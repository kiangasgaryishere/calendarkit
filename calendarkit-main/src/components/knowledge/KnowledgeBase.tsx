import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Folder, 
  File, 
  X, 
  Edit, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  PanelLeftClose, 
  PanelLeft,
  BookOpen,
  FolderOpen,
  Library,
  Menu,
  Hash,
  FileText,
  ChevronDown,
  ChevronUp,
  Settings,
  PanelRight,
  Minimize2,
  Maximize2,
  Clock,
  Keyboard,
  ArrowUpDown,
  SortAsc,
  SortDesc
} from 'lucide-react';
import NoteEditor, { Note as EditorNote } from './NoteEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCustomToast } from '@/lib/notifications';
import { cn } from '@/lib/utils';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { format } from 'date-fns';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from "@/components/ui/context-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Note extends Omit<EditorNote, 'createdAt' | 'updatedAt'> {
  tags: string[];
  dateCreated: string;
  dateModified: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Folder {
  id: string;
  name: string;
  notes: Note[];
}

const defaultFolders: Folder[] = [
  {
    id: '1',
    name: 'Personal',
    notes: [
      {
        id: '1',
        title: 'Daily Routine',
        content: '# My Daily Routine\n\n- Wake up at 6:00 AM\n- 30 minutes of exercise\n- Breakfast\n- Work from 9:00 AM to 5:00 PM\n- Evening walk\n- Dinner\n- Reading\n- Sleep by 10:30 PM',
        tags: ['routine', 'personal', 'health'],
        dateCreated: '2023-04-15',
        dateModified: '2023-04-15',
        createdAt: new Date('2023-04-15'),
        updatedAt: new Date('2023-04-15')
      }
    ]
  },
  {
    id: '2',
    name: 'Work',
    notes: [
      {
        id: '2',
        title: 'Project Ideas',
        content: '# Project Ideas\n\n## Web Application\n- Task management system\n- Personal finance tracker\n- Recipe organizer\n\n## Mobile Apps\n- Fitness tracker\n- Language learning game\n- Plant identifier',
        tags: ['work', 'projects', 'ideas'],
        dateCreated: '2023-04-16',
        dateModified: '2023-04-17',
        createdAt: new Date('2023-04-16'),
        updatedAt: new Date('2023-04-17')
      },
      {
        id: '3',
        title: 'Meeting Notes',
        content: '# Team Meeting - April 20\n\n## Attendees\n- John\n- Sarah\n- Michael\n- Emily\n\n## Action Items\n- [ ] Complete project proposal by Friday\n- [ ] Schedule follow-up meeting\n- [ ] Share research findings with team',
        tags: ['work', 'meetings', 'tasks'],
        dateCreated: '2023-04-20',
        dateModified: '2023-04-20',
        createdAt: new Date('2023-04-20'),
        updatedAt: new Date('2023-04-20')
      }
    ]
  }
];

// Add a helper function to highlight search matches in text
const HighlightedText = ({ text, highlight, maxLength = 150 }: { text: string, highlight: string, maxLength?: number }) => {
  if (!highlight.trim()) {
    return <span>{text.substring(0, maxLength)}{text.length > maxLength ? '...' : ''}</span>;
  }
  
  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.substring(0, maxLength).split(regex);
  
  return (
    <span>
      {parts.map((part, i) => (
        regex.test(part) ? 
          <span key={i} className="bg-yellow-200 dark:bg-yellow-900 rounded-sm">{part}</span> : 
          <span key={i}>{part}</span>
      ))}
      {text.length > maxLength ? '...' : ''}
    </span>
  );
};

const KnowledgeBase = () => {
  const [folders, setFolders] = useState<Folder[]>(defaultFolders);
  const [activeFolder, setActiveFolder] = useState<Folder | null>(defaultFolders[0]);
  const [activeNote, setActiveNote] = useState<Note | null>(defaultFolders[0].notes[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [newFolderName, setNewFolderName] = useState('');
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [isRenamingFolder, setIsRenamingFolder] = useState<string | null>(null);
  const [renameFolderValue, setRenameFolderValue] = useState('');
  const [isRenamingNote, setIsRenamingNote] = useState<string | null>(null);
  const [renameNoteValue, setRenameNoteValue] = useState('');
  const [isFolderSectionCollapsed, setIsFolderSectionCollapsed] = useState(false);
  const [isNotesSectionCollapsed, setIsNotesSectionCollapsed] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [sidebarSearchQuery, setSidebarSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    folders: true,
    tags: false,
    recent: false
  });
  const { showToast } = useCustomToast();
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<{[key: string]: boolean}>({});
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  const [sortOrder, setSortOrder] = useState<'name' | 'date'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [areAllFoldersCollapsed, setAreAllFoldersCollapsed] = useState(false);
  
  useEffect(() => {
    const savedFolders = localStorage.getItem('knowledgeFolders');
    const savedSidebarState = localStorage.getItem('knowledgeSidebarState');
    
    if (savedFolders) {
      try {
        const parsedFolders = JSON.parse(savedFolders);
        setFolders(parsedFolders);
        if (parsedFolders.length > 0) {
          setActiveFolder(parsedFolders[0]);
          if (parsedFolders[0].notes.length > 0) {
            setActiveNote(parsedFolders[0].notes[0]);
          } else {
            setActiveNote(null);
          }
        } else {
          setActiveFolder(null);
          setActiveNote(null);
        }
      } catch (error) {
        console.error('Error parsing saved folders:', error);
      }
    }
    
    if (savedSidebarState) {
      try {
        const parsedState = JSON.parse(savedSidebarState);
        setIsFolderSectionCollapsed(parsedState.isFolderSectionCollapsed);
      } catch (error) {
        console.error('Error parsing saved sidebar state:', error);
      }
    }
  }, []);
  
  useEffect(() => {
    localStorage.setItem('knowledgeFolders', JSON.stringify(folders));
  }, [folders]);
  
  useEffect(() => {
    localStorage.setItem('knowledgeSidebarState', JSON.stringify({ isFolderSectionCollapsed }));
  }, [isFolderSectionCollapsed]);
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only respond to keyboard shortcuts if editor is not focused
      const activeElement = document.activeElement;
      const isEditorFocused = activeElement?.classList.contains('ProseMirror') || 
                             activeElement?.tagName === 'INPUT' ||
                             activeElement?.tagName === 'TEXTAREA';
      
      if (isEditorFocused) return;
      
      // Shift + E to toggle explorer (folders panel)
      if (e.shiftKey && e.key === 'E') {
        e.preventDefault();
        toggleFolderSection();
      }
      
      // Shift + N to toggle notes panel
      if (e.shiftKey && e.key === 'N') {
        e.preventDefault();
        toggleNotesSection();
      }
      
      // F11 or Shift + F to toggle full screen
      if (e.key === 'F11' || (e.shiftKey && e.key === 'F')) {
        e.preventDefault();
        toggleFullScreen();
      }
      
      // Shift + ? to show keyboard shortcuts
      if (e.shiftKey && e.key === '?') {
        e.preventDefault();
        toggleKeyboardShortcuts();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFolderSectionCollapsed, isNotesSectionCollapsed, isFullScreen, showKeyboardShortcuts]);
  
  useEffect(() => {
    // Initialize each folder as expanded by default
    const initialExpandedState: {[key: string]: boolean} = {};
    folders.forEach(folder => {
      initialExpandedState[folder.id] = true;
    });
    setExpandedFolders(initialExpandedState);
  }, []);
  
  const handleAddFolder = () => {
    if (newFolderName.trim() === '') return;
    
    const newFolder: Folder = {
      id: Date.now().toString(),
      name: newFolderName,
      notes: []
    };
    
    setFolders([...folders, newFolder]);
    setNewFolderName('');
    setIsAddingFolder(false);
    
    showToast({
      title: "Folder created",
      description: `Folder "${newFolderName}" has been created.`
    });
  };
  
  const handleAddNote = () => {
    if (newNoteTitle.trim() === '' || !activeFolder) return;
    
    const currentDate = new Date();
    const dateString = currentDate.toISOString().split('T')[0];
    
    const newNote: Note = {
      id: Date.now().toString(),
      title: newNoteTitle,
      content: `# ${newNoteTitle}\n\nStart writing your note here...`,
      tags: [],
      dateCreated: dateString,
      dateModified: dateString,
      createdAt: currentDate,
      updatedAt: currentDate
    };
    
    const updatedFolders = folders.map(folder => {
      if (folder.id === activeFolder.id) {
        return {
          ...folder,
          notes: [...folder.notes, newNote]
        };
      }
      return folder;
    });
    
    setFolders(updatedFolders);
    setActiveFolder(updatedFolders.find(f => f.id === activeFolder.id) || null);
    setActiveNote(newNote);
    setNewNoteTitle('');
    setIsAddingNote(false);
    
    showToast({
      title: "Note created",
      description: `Note "${newNoteTitle}" has been created.`
    });
  };
  
  const handleDeleteFolder = (folderId: string) => {
    if (folders.length === 1) {
      showToast({
        title: "Cannot delete",
        description: "You need to keep at least one folder."
      });
      return;
    }
    
    const folderToDelete = folders.find(f => f.id === folderId);
    if (!folderToDelete) return;
    
    const updatedFolders = folders.filter(folder => folder.id !== folderId);
    setFolders(updatedFolders);
    
    if (activeFolder && activeFolder.id === folderId) {
      setActiveFolder(updatedFolders[0] || null);
      setActiveNote(updatedFolders[0]?.notes[0] || null);
    }
    
    showToast({
      title: "Folder deleted",
      description: `Folder "${folderToDelete.name}" has been deleted.`
    });
  };
  
  const handleRenameFolder = (folderId: string) => {
    if (renameFolderValue.trim() === '') return;
    
    const updatedFolders = folders.map(folder => {
      if (folder.id === folderId) {
        return {
          ...folder,
          name: renameFolderValue
        };
      }
      return folder;
    });
    
    setFolders(updatedFolders);
    setActiveFolder(prev => prev && {
      ...prev,
      name: prev.id === folderId ? renameFolderValue : prev.name
    });
    setIsRenamingFolder(null);
    
    showToast({
      title: "Folder renamed",
      description: `Folder has been renamed to "${renameFolderValue}".`
    });
  };
  
  const handleDeleteNote = (noteId: string) => {
    if (!activeFolder) return;
    
    const updatedFolders = folders.map(folder => {
      if (folder.id === activeFolder.id) {
        return {
          ...folder,
          notes: folder.notes.filter(note => note.id !== noteId)
        };
      }
      return folder;
    });
    
    const updatedFolder = updatedFolders.find(f => f.id === activeFolder.id);
    
    setFolders(updatedFolders);
    setActiveFolder(updatedFolder || null);
    
    if (activeNote && activeNote.id === noteId) {
      setActiveNote(updatedFolder && updatedFolder.notes.length > 0 ? updatedFolder.notes[0] : null);
    }
    
    showToast({
      title: "Note deleted",
      description: "Note has been deleted."
    });
  };
  
  const handleNoteChange = (updatedContent: string) => {
    if (!activeNote || !activeFolder) return;
    
    const currentDate = new Date();
    const dateString = currentDate.toISOString().split('T')[0];
    
    const updatedNote: Note = {
      ...activeNote,
      content: updatedContent,
      dateModified: dateString,
      updatedAt: currentDate
    };
    
    const updatedFolders = folders.map(folder => {
      if (folder.id === activeFolder.id) {
        return {
          ...folder,
          notes: folder.notes.map(note => 
            note.id === activeNote.id ? updatedNote : note
          )
        };
      }
      return folder;
    });
    
    setFolders(updatedFolders);
    setActiveNote(updatedNote);
    setActiveFolder(updatedFolders.find(f => f.id === activeFolder.id) || null);
  };

  const handleRenameNote = (noteId: string) => {
    if (renameNoteValue.trim() === '' || !activeFolder) return;
    
    const updatedFolders = folders.map(folder => {
      if (folder.id === activeFolder.id) {
        return {
          ...folder,
          notes: folder.notes.map(note => {
            if (note.id === noteId) {
              return {
                ...note,
                title: renameNoteValue
              };
            }
            return note;
          })
        };
      }
      return folder;
    });
    
    setFolders(updatedFolders);
    
    // Update active note if it's the one being renamed
    if (activeNote && activeNote.id === noteId) {
      setActiveNote({
        ...activeNote,
        title: renameNoteValue
      });
    }
    
    setIsRenamingNote(null);
    
    showToast({
      title: "Note renamed",
      description: `Note has been renamed to "${renameNoteValue}".`
    });
  };
  
  const toggleFolderSection = () => {
    setIsFolderSectionCollapsed(!isFolderSectionCollapsed);
  };

  const toggleNotesSection = () => {
    setIsNotesSectionCollapsed(!isNotesSectionCollapsed);
  };

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
    
    // If entering full screen, collapse both panels
    if (!isFullScreen) {
      setIsFolderSectionCollapsed(true);
      setIsNotesSectionCollapsed(true);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };
  
  const filteredFolders = searchQuery.trim() === '' 
    ? folders 
    : folders.map(folder => ({
        ...folder,
        notes: folder.notes.filter(note => 
          note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(searchQuery.toLowerCase())
        )
      })).filter(folder => folder.notes.length > 0);
  
  const sidebarFilteredFolders = sidebarSearchQuery.trim() === ''
    ? folders
    : folders.map(folder => {
        const matchesFolder = folder.name.toLowerCase().includes(sidebarSearchQuery.toLowerCase());
        const filteredNotes = folder.notes.filter(note => 
          note.title.toLowerCase().includes(sidebarSearchQuery.toLowerCase())
        );
        
        if (matchesFolder) return folder;
        if (filteredNotes.length > 0) return { ...folder, notes: filteredNotes };
        return { ...folder, notes: [] };
      }).filter(folder => folder.name.toLowerCase().includes(sidebarSearchQuery.toLowerCase()) || folder.notes.length > 0);

  // Get all unique tags from notes
  const allTags = Array.from(new Set(
    folders.flatMap(folder => 
      folder.notes.flatMap(note => note.tags)
    )
  ));

  // Get recent notes (last 5)
  const recentNotes = folders
    .flatMap(folder => folder.notes)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);
  
  const toggleFolder = (folderId: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setExpandedFolders(prev => ({
      ...prev,
      [folderId]: !prev[folderId]
    }));
  };

  const toggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen);
  };

  const toggleSortOrder = () => {
    if (sortOrder === 'name') {
      setSortOrder('date');
      showToast({
        title: "Sort changed",
        description: `Sorting by ${sortDirection === 'asc' ? 'oldest' : 'newest'} first`
      });
    } else {
      setSortOrder('name');
      showToast({
        title: "Sort changed",
        description: `Sorting ${sortDirection === 'asc' ? 'A to Z' : 'Z to A'}`
      });
    }
  };

  const toggleSortDirection = () => {
    setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    showToast({
      title: "Sort direction changed",
      description: sortDirection === 'asc' 
        ? (sortOrder === 'name' ? 'Sorting Z to A' : 'Sorting by newest first')
        : (sortOrder === 'name' ? 'Sorting A to Z' : 'Sorting by oldest first')
    });
  };

  const collapseAllFolders = () => {
    const updatedFolders = { ...expandedFolders };
    folders.forEach(folder => {
      updatedFolders[folder.id] = false;
    });
    setExpandedFolders(updatedFolders);
    setAreAllFoldersCollapsed(true);
    showToast({
      title: "Folders collapsed",
      description: "All folders have been collapsed"
    });
  };

  const expandAllFolders = () => {
    const updatedFolders = { ...expandedFolders };
    folders.forEach(folder => {
      updatedFolders[folder.id] = true;
    });
    setExpandedFolders(updatedFolders);
    setAreAllFoldersCollapsed(false);
    showToast({
      title: "Folders expanded",
      description: "All folders have been expanded"
    });
  };

  const toggleAllFolders = () => {
    if (areAllFoldersCollapsed) {
      expandAllFolders();
    } else {
      collapseAllFolders();
    }
  };

  const renderUnifiedNavigation = () => {
    const filteredItems = folders
      .map(folder => {
        // Filter notes within each folder based on search query
        const filteredNotes = folder.notes.filter(
          note => 
            searchQuery ? (
              note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
              note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
              note.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
            ) : true
        );
        
        // Sort the filtered notes based on current sort settings
        const sortedNotes = [...filteredNotes].sort((a, b) => {
          if (sortOrder === 'name') {
            const comparison = a.title.localeCompare(b.title);
            return sortDirection === 'asc' ? comparison : -comparison;
          } else {
            const dateA = new Date(a.updatedAt).getTime();
            const dateB = new Date(b.updatedAt).getTime();
            return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
          }
        });
        
        return {
          folder,
          filteredNotes: sortedNotes
        };
      })
      // Only show folders with matching notes if there's a search query
      .filter(({ folder, filteredNotes }) => 
        !searchQuery || filteredNotes.length > 0
      );
      
    return (
      <div className={cn(
        "flex flex-col h-full bg-background transition-all duration-300 ease-in-out",
        isSidePanelOpen ? "w-full" : "w-full",
        !isFullScreen && "rounded-l-lg"
      )}>
        {/* Top toolbar with icons */}
        <div className={cn(
          "p-2 flex items-center justify-between border-b border-border/40",
          !isFullScreen && "rounded-tl-lg"
        )}>
          <div className="flex gap-3">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 text-muted-foreground hover:text-foreground transition-transform duration-300"
                    onClick={toggleSidePanel}
                  >
                    {isSidePanelOpen ? 
                      <ChevronLeft className="h-4 w-4" /> : 
                      <ChevronRight className="h-4 w-4" />
                    }
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>{isSidePanelOpen ? 'Collapse sidebar' : 'Expand sidebar'}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                    <Search className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Search</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                    <Hash className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Tags</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={toggleFullScreen}
                >
                  {isFullScreen ? 
                    <Minimize2 className="h-4 w-4" /> : 
                    <Maximize2 className="h-4 w-4" />
                  }
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{isFullScreen ? 'Exit full screen' : 'Full screen'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        {/* Second toolbar with content actions */}
        <div className="px-2 py-1.5 flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    if (activeFolder) {
                      setIsAddingNote(true);
                    } else if (folders.length > 0) {
                      setActiveFolder(folders[0]);
                      setIsAddingNote(true);
                    } else {
                      setIsAddingFolder(true);
                    }
                  }}
                >
                  <FileText className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>New note</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={() => setIsAddingFolder(true)}
                >
                  <Folder className="h-3.5 w-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>New folder</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <div className="flex-1">
            {searchQuery && (
              <div className="text-xs text-muted-foreground pl-2">
                {filteredItems.flatMap(item => item.filteredNotes).length} results
              </div>
            )}
          </div>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                  onClick={toggleAllFolders}
                >
                  {areAllFoldersCollapsed ? 
                    <ChevronDown className="h-3.5 w-3.5" /> : 
                    <ChevronUp className="h-3.5 w-3.5" />
                  }
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>{areAllFoldersCollapsed ? 'Expand all folders' : 'Collapse all folders'}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <SortAsc className="h-3.5 w-3.5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-1">
              <div className="space-y-1">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={cn(
                    "w-full justify-start text-xs",
                    sortOrder === 'name' && sortDirection === 'asc' && "bg-accent"
                  )}
                  onClick={() => {
                    setSortOrder('name');
                    setSortDirection('asc');
                    showToast({
                      title: "Sort changed",
                      description: "Sorting A to Z"
                    });
                  }}
                >
                  <SortAsc className="h-3.5 w-3.5 mr-2" />
                  Name (A to Z)
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={cn(
                    "w-full justify-start text-xs",
                    sortOrder === 'name' && sortDirection === 'desc' && "bg-accent"
                  )}
                  onClick={() => {
                    setSortOrder('name');
                    setSortDirection('desc');
                    showToast({
                      title: "Sort changed",
                      description: "Sorting Z to A"
                    });
                  }}
                >
                  <SortDesc className="h-3.5 w-3.5 mr-2" />
                  Name (Z to A)
                </Button>
                
                <Separator className="my-1" />
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={cn(
                    "w-full justify-start text-xs",
                    sortOrder === 'date' && sortDirection === 'desc' && "bg-accent"
                  )}
                  onClick={() => {
                    setSortOrder('date');
                    setSortDirection('desc');
                    showToast({
                      title: "Sort changed",
                      description: "Sorting by newest first"
                    });
                  }}
                >
                  <Clock className="h-3.5 w-3.5 mr-2" />
                  Date (Newest first)
                </Button>
                
                <Button 
                  variant="ghost" 
                  size="sm"
                  className={cn(
                    "w-full justify-start text-xs",
                    sortOrder === 'date' && sortDirection === 'asc' && "bg-accent"
                  )}
                  onClick={() => {
                    setSortOrder('date');
                    setSortDirection('asc');
                    showToast({
                      title: "Sort changed",
                      description: "Sorting by oldest first"
                    });
                  }}
                >
                  <Clock className="h-3.5 w-3.5 rotate-180 mr-2" />
                  Date (Oldest first)
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        
        {/* Search input - only visible when search is active */}
        {searchQuery !== "" || document.activeElement?.id === "notes-search" ? (
          <div className="px-3 py-2">
            <div className="relative">
              <Search className="absolute left-2 top-2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                id="notes-search"
                type="text"
                placeholder="Search..."
                className="pl-8 h-8 text-sm border-none bg-muted/30 focus-visible:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus={searchQuery !== ""}
              />
              {searchQuery && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1 h-6 w-6"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        ) : null}
        
        {/* Adding folder input */}
        {isAddingFolder && (
          <div className="px-3 py-2">
            <div className="relative">
              <Folder className="absolute left-2 top-2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder="New folder..."
                className="pl-8 h-8 text-sm border-none bg-muted/30 focus-visible:ring-0"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddFolder();
                  if (e.key === 'Escape') {
                    setIsAddingFolder(false);
                    setNewFolderName('');
                  }
                }}
                autoFocus
              />
              <div className="absolute right-1 top-1 flex">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={handleAddFolder}
                  disabled={!newFolderName.trim()}
                >
                  <Plus className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => {
                    setIsAddingFolder(false);
                    setNewFolderName('');
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Folders and Notes List */}
        <ScrollArea className={cn(
          "flex-1 px-1 py-2",
          !isFullScreen && "px-2 py-0 mt-2"
        )}>
          {filteredItems.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <FileText className="h-6 w-6 mx-auto mb-2 opacity-30" />
              <p className="text-xs">
                {searchQuery 
                  ? 'No matching notes found' 
                  : 'No notes yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-0 mt-1">
              {filteredItems.map(({ folder, filteredNotes }) => (
                <div key={folder.id} className="mb-0">
                  {/* Folder header */}
                  <div 
                    className={cn(
                      "flex items-center px-2 py-1 rounded cursor-pointer group text-sm",
                      activeFolder?.id === folder.id && !searchQuery 
                        ? "text-foreground" 
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={() => {
                      if (!searchQuery) {
                        setActiveFolder(folder);
                        if (folder.notes.length > 0) {
                          setActiveNote(folder.notes[0]);
                        }
                      }
                    }}
                  >
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 mr-1"
                      onClick={(e) => toggleFolder(folder.id, e)}
                    >
                      {expandedFolders[folder.id] 
                        ? <ChevronDown className="h-3 w-3" /> 
                        : <ChevronRight className="h-3 w-3" />
                      }
                    </Button>
                    
                    <span className="text-xs font-medium truncate flex-1">
                      {isRenamingFolder === folder.id ? (
                        <Input
                          type="text"
                          className="h-6 text-xs py-0 px-1 border-none bg-muted/30 focus-visible:ring-0"
                          value={renameFolderValue}
                          onChange={(e) => setRenameFolderValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameFolder(folder.id);
                            if (e.key === 'Escape') {
                              setIsRenamingFolder(null);
                              setRenameFolderValue('');
                            }
                          }}
                          onClick={(e) => e.stopPropagation()}
                          autoFocus
                        />
                      ) : (
                        folder.name
                      )}
                    </span>
                    
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsRenamingFolder(folder.id);
                          setRenameFolderValue(folder.name);
                        }}
                      >
                        <Edit className="h-2.5 w-2.5" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFolder(folder.id);
                        }}
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveFolder(folder);
                          setIsAddingNote(true);
                        }}
                      >
                        <Plus className="h-2.5 w-2.5" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Notes within folder */}
                  {expandedFolders[folder.id] && filteredNotes.length > 0 && (
                    <div className="mt-0 ml-5 space-y-0">
                      {filteredNotes.map(note => (
                        <div
                          key={note.id}
                          className={cn(
                            "flex items-start px-2 py-1 rounded cursor-pointer group text-xs",
                            activeNote?.id === note.id
                              ? "bg-muted/50 text-foreground"
                              : "hover:bg-muted/30 text-muted-foreground hover:text-foreground"
                          )}
                          onClick={() => {
                            setActiveFolder(folder);
                            setActiveNote(note);
                          }}
                        >
                          <div className="flex-1 min-w-0">
                            <div className="truncate">
                              {isRenamingNote === note.id ? (
                                <Input
                                  type="text"
                                  className="h-6 text-xs py-0 px-1 border-none bg-muted/30 focus-visible:ring-0"
                                  value={renameNoteValue}
                                  onChange={(e) => setRenameNoteValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleRenameNote(note.id);
                                    if (e.key === 'Escape') {
                                      setIsRenamingNote(null);
                                      setRenameNoteValue('');
                                    }
                                  }}
                                  onClick={(e) => e.stopPropagation()}
                                  autoFocus
                                />
                              ) : (
                                <HighlightedText 
                                  text={note.title} 
                                  highlight={searchQuery} 
                                  maxLength={note.title.length} 
                                />
                              )}
                            </div>
                            
                            {searchQuery && (
                              <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                                <HighlightedText 
                                  text={note.content.replace(/<[^>]*>?/gm, '')} 
                                  highlight={searchQuery} 
                                  maxLength={80}
                                />
                              </p>
                            )}
                          </div>
                          
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-0.5 ml-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-4 w-4 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsRenamingNote(note.id);
                                setRenameNoteValue(note.title);
                              }}
                            >
                              <Edit className="h-2.5 w-2.5" />
                            </Button>
                            
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-4 w-4 p-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteNote(note.id);
                              }}
                            >
                              <Trash2 className="h-2.5 w-2.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        {/* Keyboard shortcuts button at the bottom */}
        <div className="p-2 mt-auto border-t border-border/40">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-xs text-muted-foreground hover:text-foreground"
            onClick={toggleKeyboardShortcuts}
          >
            <Keyboard className="h-3 w-3 mr-2" />
            <span>Keyboard Shortcuts</span>
          </Button>
        </div>
      </div>
    );
  };

  const handleTagsChange = (noteId: string, tags: string[]) => {
    const updatedFolders = folders.map(folder => {
      const noteIndex = folder.notes.findIndex(note => note.id === noteId);
      if (noteIndex >= 0) {
        const updatedNotes = [...folder.notes];
        updatedNotes[noteIndex] = {
          ...updatedNotes[noteIndex],
          tags,
          updatedAt: new Date(),
          dateModified: new Date().toISOString().split('T')[0]
        };
        return { ...folder, notes: updatedNotes };
      }
      return folder;
    });
    
    setFolders(updatedFolders);
    
    if (activeNote && activeNote.id === noteId) {
      setActiveNote({ ...activeNote, tags, updatedAt: new Date() });
    }
    
    showToast({
      title: "Tags updated",
      description: "Your note tags have been updated."
    });
  };

  const toggleKeyboardShortcuts = () => {
    setShowKeyboardShortcuts(!showKeyboardShortcuts);
  };

  return (
    <div className={cn(
      "flex h-full transition-all",
      isFullScreen ? "fixed inset-0 z-50 bg-background" : "py-2"
    )}>
      <div className={cn(
        "flex w-full h-full overflow-hidden", 
        !isFullScreen && "max-w-[1800px] mx-auto px-4 rounded-lg border border-border/40 shadow-sm"
      )}>
        {/* Sidebar container with proper border styling */}
        <div 
          className={cn(
            "flex transition-all duration-300 ease-in-out",
            isSidePanelOpen ? (isFullScreen ? "w-[280px]" : "w-[300px]") : "w-0",
            !isFullScreen && "rounded-l-lg"
          )}
        >
          {/* Unified Navigation Panel */}
          {isSidePanelOpen && (
            <div className="h-full w-full flex flex-col">
              {renderUnifiedNavigation()}
            </div>
          )}
        </div>
        
        {/* Separator - only visible in full screen mode */}
        {isFullScreen && isSidePanelOpen && (
          <div className="border-l border-border/40 h-full"></div>
        )}
        
        {/* Editor Panel */}
        <div className={cn(
          "flex-1 flex flex-col min-w-0 relative bg-background",
          !isFullScreen && "rounded-r-lg",
          !isFullScreen && isSidePanelOpen && "border-l border-border/40"
        )}>
          {/* Top toolbar */}
          <div className={cn(
            "p-2 flex items-center justify-between border-b border-border/40",
            !isFullScreen && "rounded-tr-lg"
          )}>
            <div className="flex gap-3">
              {!isSidePanelOpen && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-muted-foreground hover:text-foreground transition-transform duration-300"
                        onClick={toggleSidePanel}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p>Expand sidebar</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              
              {!isFullScreen && activeNote && (
                <div className="text-sm ml-2 font-medium text-foreground">
                  {activeNote.title}
                </div>
              )}
            </div>
            
            <div className="flex gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={toggleFullScreen}
                    >
                      {isFullScreen ? 
                        <Minimize2 className="h-4 w-4" /> : 
                        <Maximize2 className="h-4 w-4" />
                      }
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">
                    <p>{isFullScreen ? 'Exit full screen' : 'Full screen'}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          
          {/* Note Editor or Empty State */}
          {activeNote ? (
            <div className={cn(
              "flex-1 overflow-hidden",
              !isFullScreen && "p-2"
            )}>
              <NoteEditor 
                note={activeNote} 
                onChange={handleNoteChange}
                onTagsChange={(tags) => handleTagsChange(activeNote.id, tags)}
                isFullScreen={isFullScreen}
              />
            </div>
          ) : (
            <div className={cn(
              "flex flex-col items-center justify-center h-full text-center p-8",
              !isFullScreen && "rounded-b-lg"
            )}>
              <FileText className="h-12 w-12 text-muted-foreground/30 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Note Selected</h3>
              <p className="text-muted-foreground max-w-md mb-6 text-sm">
                {activeFolder ? 
                  `There are no notes in this folder. Create your first note to get started.` : 
                  `Select a folder from the sidebar or create a new one to get started.`
                }
              </p>
              {activeFolder && (
                <Button 
                  variant="outline" 
                  className="text-xs"
                  onClick={() => setIsAddingNote(true)}
                >
                  <Plus className="h-3.5 w-3.5 mr-2" />
                  Create Note
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Add Note Dialog */}
      {isAddingNote && activeFolder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-sm p-4">
            <h2 className="text-base font-medium mb-3">Create New Note</h2>
            <Input
              type="text"
              placeholder="Note title..."
              className="mb-3"
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddNote();
                if (e.key === 'Escape') {
                  setIsAddingNote(false);
                  setNewNoteTitle('');
                }
              }}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsAddingNote(false);
                  setNewNoteTitle('');
                }}
              >
                Cancel
              </Button>
              <Button 
                size="sm"
                onClick={handleAddNote}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Rename Note Overlay */}
      {isRenamingNote && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-sm p-4">
            <h2 className="text-base font-medium mb-3">Rename Note</h2>
            <Input
              type="text"
              placeholder="Note title..."
              className="mb-3"
              value={renameNoteValue}
              onChange={(e) => setRenameNoteValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleRenameNote(isRenamingNote);
                if (e.key === 'Escape') {
                  setIsRenamingNote(null);
                  setRenameNoteValue('');
                }
              }}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsRenamingNote(null);
                  setRenameNoteValue('');
                }}
              >
                Cancel
              </Button>
              <Button 
                size="sm"
                onClick={() => handleRenameNote(isRenamingNote)}
              >
                Rename
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Keyboard Shortcuts Panel */}
      {showKeyboardShortcuts && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg shadow-lg w-full max-w-sm p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-medium">Keyboard Shortcuts</h2>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={toggleKeyboardShortcuts}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
            
            <ScrollArea className="h-[320px] pr-4">
              <div className="space-y-3">
                <div>
                  <h3 className="text-xs font-medium mb-1.5 text-muted-foreground">Navigation</h3>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-foreground">Toggle full screen</span>
                      <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">Shift + F</kbd>
                    </div>
                  </div>
                </div>
                
                <Separator className="bg-muted/30" />
                
                <div>
                  <h3 className="text-xs font-medium mb-1.5 text-muted-foreground">Editor</h3>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-foreground">Bold text</span>
                      <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">Ctrl + B</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">Italic text</span>
                      <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">Ctrl + I</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">Underline text</span>
                      <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">Ctrl + U</kbd>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-foreground">Open slash commands</span>
                      <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">/</kbd>
                    </div>
                  </div>
                </div>
                
                <Separator className="bg-muted/30" />
                
                <div>
                  <h3 className="text-xs font-medium mb-1.5 text-muted-foreground">General</h3>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-foreground">Show shortcuts</span>
                      <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px]">Shift + ?</kbd>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
            
            <div className="mt-3 flex justify-end">
              <Button 
                size="sm" 
                onClick={toggleKeyboardShortcuts}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeBase;
