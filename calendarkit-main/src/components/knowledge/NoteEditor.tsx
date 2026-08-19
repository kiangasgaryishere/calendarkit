import React, { useCallback, useMemo, useState, KeyboardEvent } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { 
  Calendar, Tag as TagIcon, Hash, FileText, Clock, Bold as BoldIcon, Italic as ItalicIcon, 
  Underline as UnderlineIcon, Heading1, Heading2, Heading3, ListOrdered, List, Code, Quote,
  SeparatorHorizontal, CheckSquare, Plus, X
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { EditorContextMenu } from './EditorContextMenu';
import './editor-styles.css';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Heading, { Level } from '@tiptap/extension-heading';
import Bold from '@tiptap/extension-bold';
import Italic from '@tiptap/extension-italic';
import { SlashCommandsExtension } from './SlashCommandsExtension';
import BulletList from '@tiptap/extension-bullet-list';
import OrderedList from '@tiptap/extension-ordered-list';
import ListItem from '@tiptap/extension-list-item';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Blockquote from '@tiptap/extension-blockquote';
import CodeBlock from '@tiptap/extension-code-block';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  tags?: string[];
}

interface NoteEditorProps {
  note: Note;
  onChange: (updatedContent: string) => void;
  onTagsChange?: (tags: string[]) => void;
  isFullScreen?: boolean;
}

const ToolbarButton = ({ 
  onClick, 
  isActive = false, 
  tooltip, 
  children 
}: { 
  onClick: () => void, 
  isActive?: boolean, 
  tooltip: string, 
  children: React.ReactNode 
}) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={onClick}
          className={cn(
            "p-2 rounded-md transition-colors", 
            isActive 
              ? "bg-primary/20 text-primary" 
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

const NoteEditor: React.FC<NoteEditorProps> = ({ 
  note, 
  onChange, 
  onTagsChange,
  isFullScreen 
}) => {
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');
  const tags = note.tags || [];

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // Disable specific extensions if you're including them individually
        heading: false, 
        bulletList: false,
        orderedList: false,
        listItem: false,
        blockquote: false,
        codeBlock: false,
      }),
      Underline,
      Heading.configure({
        levels: [1, 2, 3],
      }),
      Bold,
      Italic,
      BulletList,
      OrderedList,
      ListItem,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Blockquote,
      CodeBlock,
      SlashCommandsExtension,
    ],
    content: note.content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  const handleFormatHeading = useCallback((level: Level) => {
    editor?.chain().focus().setHeading({ level }).run();
  }, [editor]);

  const handleFormatText = useCallback((formatType: 'bold' | 'italic' | 'underline') => {
    switch (formatType) {
      case 'bold':
        editor?.chain().focus().toggleBold().run();
        break;
      case 'italic':
        editor?.chain().focus().toggleItalic().run();
        break;
      case 'underline':
        editor?.chain().focus().toggleUnderline().run();
        break;
    }
  }, [editor]);
  
  const handleAddTag = () => {
    const tagText = newTag.trim().toLowerCase();
    
    if (tagText && !tags.includes(tagText) && onTagsChange) {
      onTagsChange([...tags, tagText]);
      setNewTag('');
      setIsAddingTag(false);
    }
  };
  
  const handleRemoveTag = (tagToRemove: string) => {
    if (onTagsChange) {
      onTagsChange(tags.filter(tag => tag !== tagToRemove));
    }
  };
  
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    } else if (e.key === 'Escape') {
      setIsAddingTag(false);
      setNewTag('');
    }
  };

  return (
    <div className={cn('flex flex-col h-full', isFullScreen && 'h-screen')}>
      <div className={cn('p-4 border-b border-border bg-muted/20', isFullScreen && 'hidden')}>
        <h2 className="text-lg font-medium mb-2 font-poppins">{note.title}</h2>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>Updated: {format(note.updatedAt, 'MMM d, yyyy')}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center">
              <TagIcon className="h-3.5 w-3.5 text-muted-foreground mr-2" />
              <span className="text-xs text-muted-foreground">Tags:</span>
            </div>
            
            <div className="flex flex-wrap gap-1 items-center">
              {tags.length === 0 ? (
                <span className="text-xs text-muted-foreground italic">No tags</span>
              ) : (
                tags.map(tag => (
                  <Badge 
                    key={tag} 
                    variant="outline" 
                    className="px-1.5 py-0 h-5 text-[10px] bg-background/50 group"
                  >
                    {tag}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-3.5 w-3.5 ml-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleRemoveTag(tag)}
                    >
                      <X className="h-2 w-2" />
                    </Button>
                  </Badge>
                ))
              )}
              
              {isAddingTag ? (
                <div className="inline-flex h-5 items-center">
                  <Input
                    type="text"
                    placeholder="Add tag..."
                    className="h-5 text-[10px] py-0 px-1.5 w-20 border-border"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={handleKeyDown}
                    autoFocus
                  />
                  <div className="flex">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 p-0.5"
                      onClick={handleAddTag}
                      disabled={!newTag.trim()}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 p-0.5"
                      onClick={() => {
                        setIsAddingTag(false);
                        setNewTag('');
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 rounded-full"
                  onClick={() => setIsAddingTag(true)}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {editor && (
        <div className="border-b border-border p-1 px-2 flex items-center overflow-x-auto gap-1 bg-muted/10">
          <ToolbarButton 
            onClick={() => handleFormatText('bold')} 
            isActive={editor.isActive('bold')}
            tooltip="Bold (Ctrl+B)"
          >
            <BoldIcon className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => handleFormatText('italic')} 
            isActive={editor.isActive('italic')}
            tooltip="Italic (Ctrl+I)"
          >
            <ItalicIcon className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => handleFormatText('underline')} 
            isActive={editor.isActive('underline')}
            tooltip="Underline (Ctrl+U)"
          >
            <UnderlineIcon className="h-4 w-4" />
          </ToolbarButton>
          
          <Separator orientation="vertical" className="mx-1 h-6" />
          
          <ToolbarButton 
            onClick={() => handleFormatHeading(1 as Level)} 
            isActive={editor.isActive('heading', { level: 1 })}
            tooltip="Heading 1"
          >
            <Heading1 className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => handleFormatHeading(2 as Level)} 
            isActive={editor.isActive('heading', { level: 2 })}
            tooltip="Heading 2"
          >
            <Heading2 className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => handleFormatHeading(3 as Level)} 
            isActive={editor.isActive('heading', { level: 3 })}
            tooltip="Heading 3"
          >
            <Heading3 className="h-4 w-4" />
          </ToolbarButton>
          
          <Separator orientation="vertical" className="mx-1 h-6" />
          
          <ToolbarButton 
            onClick={() => editor.chain().focus().toggleBulletList().run()} 
            isActive={editor.isActive('bulletList')}
            tooltip="Bullet List"
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => editor.chain().focus().toggleOrderedList().run()} 
            isActive={editor.isActive('orderedList')}
            tooltip="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => editor.chain().focus().toggleTaskList().run()} 
            isActive={editor.isActive('taskList')}
            tooltip="Task List"
          >
            <CheckSquare className="h-4 w-4" />
          </ToolbarButton>
          
          <Separator orientation="vertical" className="mx-1 h-6" />
          
          <ToolbarButton 
            onClick={() => editor.chain().focus().toggleBlockquote().run()} 
            isActive={editor.isActive('blockquote')}
            tooltip="Quote"
          >
            <Quote className="h-4 w-4" />
          </ToolbarButton>
          
          <ToolbarButton 
            onClick={() => editor.chain().focus().toggleCodeBlock().run()} 
            isActive={editor.isActive('codeBlock')}
            tooltip="Code Block"
          >
            <Code className="h-4 w-4" />
          </ToolbarButton>
          
          <div className="ml-auto text-xs text-muted-foreground italic">
            Tip: Type '/' for commands
          </div>
        </div>
      )}
      
      <div className={cn('flex-1 p-4 overflow-auto', isFullScreen && 'h-screen')}>
        <EditorContextMenu
          onFormatHeading={handleFormatHeading}
          onFormatText={handleFormatText}
        >
          <EditorContent editor={editor} className="w-full h-full p-4 rounded-sm bg-background border-none resize-none focus:outline-none focus:ring-0 text-sm font-poppins" />
        </EditorContextMenu>
      </div>
    </div>
  );
};

export default NoteEditor;
