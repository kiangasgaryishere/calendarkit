import { Extension } from '@tiptap/core'
import { ReactRenderer } from '@tiptap/react'
import Suggestion from '@tiptap/suggestion'
import tippy from 'tippy.js'
import 'tippy.js/dist/tippy.css'
import {
  Bold as BoldIcon,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Image,
  CheckSquare,
} from 'lucide-react'
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react'

export const SlashCommandsList = forwardRef((props: any, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selectItem = useCallback((index: number) => {
    const item = props.items[index]
    if (item) {
      props.command(item)
      // Hide the popup after selection
      if (props.onSelect) {
        props.onSelect(item)
      }
    }
  }, [props])

  const upHandler = () => {
    setSelectedIndex((prev) => (prev + props.items.length - 1) % props.items.length)
  }

  const downHandler = () => {
    setSelectedIndex((prev) => (prev + 1) % props.items.length)
  }

  const enterHandler = () => {
    selectItem(selectedIndex)
  }

  useEffect(() => setSelectedIndex(0), [props.items])

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === 'ArrowUp') {
        upHandler()
        return true
      }

      if (event.key === 'ArrowDown') {
        downHandler()
        return true
      }

      if (event.key === 'Enter') {
        enterHandler()
        return true
      }

      return false
    },
  }))

  return (
    <div className="slash-commands-menu">
      <div className="slash-commands-header">
        <div className="slash-commands-title">Basic blocks</div>
      </div>
      <div className="slash-commands-items">
        {props.items.map((item: any, index: number) => {
          const isSelected = index === selectedIndex
          return (
            <button
              className={`slash-commands-item ${isSelected ? 'slash-commands-item-selected' : ''}`}
              key={index}
              onClick={() => selectItem(index)}
            >
              <div className="slash-commands-item-icon">{item.icon}</div>
              <div className="slash-commands-item-content">
                <div className="slash-commands-item-title">{item.title}</div>
                <div className="slash-commands-item-description">{item.description}</div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
})

SlashCommandsList.displayName = 'SlashCommandsList'

const slashCommands = [
  {
    title: 'Text',
    description: 'Just start writing with plain text.',
    icon: <BoldIcon size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).setParagraph().run()
    },
  },
  {
    title: 'Heading 1',
    description: 'Large section heading.',
    icon: <Heading1 size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 1 }).run()
    },
  },
  {
    title: 'Heading 2',
    description: 'Medium section heading.',
    icon: <Heading2 size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 2 }).run()
    },
  },
  {
    title: 'Heading 3',
    description: 'Small section heading.',
    icon: <Heading3 size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).setHeading({ level: 3 }).run()
    },
  },
  {
    title: 'Bullet List',
    description: 'Create a simple bullet list.',
    icon: <List size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run()
    },
  },
  {
    title: 'Numbered List',
    description: 'Create a numbered list.',
    icon: <ListOrdered size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run()
    },
  },
  {
    title: 'Quote',
    description: 'Capture a quote.',
    icon: <Quote size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleBlockquote().run()
    },
  },
  {
    title: 'Code',
    description: 'Capture a code snippet.',
    icon: <Code size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
    },
  },
  {
    title: 'Bold',
    description: 'Make text bold.',
    icon: <BoldIcon size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleBold().run()
    },
  },
  {
    title: 'Italic',
    description: 'Make text italic.',
    icon: <ItalicIcon size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleItalic().run()
    },
  },
  {
    title: 'Underline',
    description: 'Underline text.',
    icon: <UnderlineIcon size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleUnderline().run()
    },
  },
  {
    title: 'Task List',
    description: 'Create a task list.',
    icon: <CheckSquare size={18} />,
    command: ({ editor, range }: any) => {
      editor.chain().focus().deleteRange(range).toggleTaskList().run()
    },
  },
]

export const SlashCommandsExtension = Extension.create({
  name: 'slashCommands',
  
  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: '/',
        startOfLine: true,
        items: ({ query }: { query: string }) => {
          return slashCommands.filter(item => 
            item.title.toLowerCase().includes(query.toLowerCase()) ||
            item.description.toLowerCase().includes(query.toLowerCase())
          )
        },
        render: () => {
          let component: ReactRenderer
          let popup: any

          return {
            onStart: (props: any) => {
              component = new ReactRenderer(SlashCommandsList, {
                props: {
                  ...props,
                  onSelect: (item: any) => {
                    // Execute the command
                    if (item.command) {
                      item.command({
                        editor: props.editor,
                        range: props.range
                      })
                    }
                    // Close the popup
                    popup[0].hide()
                  }
                },
                editor: props.editor,
              })

              popup = tippy('body', {
                getReferenceClientRect: props.clientRect,
                appendTo: () => document.body,
                content: component.element,
                showOnCreate: true,
                interactive: true,
                trigger: 'manual',
                placement: 'bottom-start',
              })
            },
            onUpdate(props: any) {
              component.updateProps(props)

              popup[0].setProps({
                getReferenceClientRect: props.clientRect,
              })
            },
            onKeyDown(props: any) {
              if (props.event.key === 'Escape') {
                popup[0].hide()
                return true
              }
              return (component.ref as { onKeyDown: (props: any) => boolean })?.onKeyDown(props) || false
            },
            onExit() {
              popup[0].destroy()
              component.destroy()
            },
          }
        },
      }),
    ]
  },
})
