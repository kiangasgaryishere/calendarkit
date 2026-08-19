import React, { useState, useRef, useEffect } from 'react';
import { Level } from '@tiptap/extension-heading';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@/components/ui/context-menu";
import { cn } from "@/lib/utils";
import { 
  Heading1, 
  Heading2, 
  Heading3, 
  Bold as BoldIcon, 
  Italic as ItalicIcon, 
  Underline as UnderlineIcon, 
  Type 
} from 'lucide-react';

interface EditorContextMenuProps {
  children: React.ReactNode;
  onFormatHeading: (level: Level) => void;
  onFormatText: (format: 'bold' | 'italic' | 'underline') => void;
}

export const EditorContextMenu: React.FC<EditorContextMenuProps> = ({
  children,
  onFormatHeading,
  onFormatText,
}) => {
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        {children}
      </ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        <ContextMenuItem onClick={() => onFormatText('bold')} className="flex items-center">
          <BoldIcon className="mr-2 h-4 w-4" />
          <span>Bold</span>
          <span className="ml-auto text-xs text-muted-foreground">Ctrl+B</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onFormatText('italic')} className="flex items-center">
          <ItalicIcon className="mr-2 h-4 w-4" />
          <span>Italic</span>
          <span className="ml-auto text-xs text-muted-foreground">Ctrl+I</span>
        </ContextMenuItem>
        <ContextMenuItem onClick={() => onFormatText('underline')} className="flex items-center">
          <UnderlineIcon className="mr-2 h-4 w-4" />
          <span>Underline</span>
          <span className="ml-auto text-xs text-muted-foreground">Ctrl+U</span>
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuSub>
          <ContextMenuSubTrigger className="flex items-center">
            <Type className="mr-2 h-4 w-4" />
            <span>Turn into</span>
          </ContextMenuSubTrigger>
          <ContextMenuSubContent className="w-56">
            <ContextMenuItem onClick={() => onFormatHeading(1 as Level)} className="flex items-center">
              <Heading1 className="mr-2 h-4 w-4" />
              <span>Heading 1</span>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onFormatHeading(2 as Level)} className="flex items-center">
              <Heading2 className="mr-2 h-4 w-4" />
              <span>Heading 2</span>
            </ContextMenuItem>
            <ContextMenuItem onClick={() => onFormatHeading(3 as Level)} className="flex items-center">
              <Heading3 className="mr-2 h-4 w-4" />
              <span>Heading 3</span>
            </ContextMenuItem>
          </ContextMenuSubContent>
        </ContextMenuSub>
      </ContextMenuContent>
    </ContextMenu>
  );
};
