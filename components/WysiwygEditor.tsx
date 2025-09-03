import React, { useRef, useEffect } from 'react';

interface WysiwygEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const WysiwygEditor: React.FC<WysiwygEditorProps> = ({ value, onChange }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const editor = editorRef.current;
    if (editor && value !== editor.innerHTML) {
      editor.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCmd = (command: string) => {
    document.execCommand(command, false, undefined);
    editorRef.current?.focus();
    handleInput(); // to update state after command
  };
  
  const addLink = () => {
    const selection = window.getSelection();
    if (!selection || selection.toString().length === 0) {
      alert("Please select the text you want to hyperlink.");
      return;
    }
    
    const url = prompt("Enter the URL for the link:");
    if (url) {
      document.execCommand('createLink', false, url);
    }
    editorRef.current?.focus();
    handleInput();
  };
  
  const embedImage = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64Image = reader.result as string;
          // Add default styling for responsive and well-designed embedded images
          const imageHtml = `<img src="${base64Image}" alt="Embedded image" style="max-width: 100%; height: auto; border-radius: 8px; margin: 1rem 0; border: 1px solid #475569;" />`;
          
          editorRef.current?.focus();
          document.execCommand('insertHTML', false, imageHtml);
          handleInput();
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const getYouTubeVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const embedYouTubeVideo = () => {
    const url = prompt("Enter the YouTube video URL:");
    if (!url) return;

    const videoId = getYouTubeVideoId(url);
    if (videoId) {
      const videoHtml = `
        <div style="position: relative; padding-bottom: 56.25%; /* 16:9 */ height: 0; overflow: hidden; max-width: 100%; border-radius: 8px; margin: 1rem 0; border: 1px solid #475569;">
          <iframe
            style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
            src="https://www.youtube.com/embed/${videoId}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            title="Embedded YouTube video">
          </iframe>
        </div>
      `;
      editorRef.current?.focus();
      document.execCommand('insertHTML', false, videoHtml);
      handleInput();
    } else {
      alert("Invalid YouTube URL provided. Please enter a valid URL.");
    }
  };

  const ToolbarButton: React.FC<{onClick: () => void, children: React.ReactNode, title: string}> = ({onClick, children, title}) => (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className="p-2 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-colors"
      onMouseDown={e => e.preventDefault()} // prevent editor from losing focus
    >
        {children}
    </button>
  );

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus-within:ring-2 focus-within:ring-cyan-500 focus-within:border-cyan-500 transition">
        <div className="flex items-center space-x-1 p-2 border-b border-slate-300 dark:border-slate-600 flex-wrap">
            <ToolbarButton onClick={() => execCmd('bold')} title="Bold">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a1 1 0 011-1h6.5a3.5 3.5 0 010 7H8v4a1 1 0 11-2 0V4H4zm3 2v3h3.5a1.5 1.5 0 000-3H7z" clipRule="evenodd" /></svg>
            </ToolbarButton>
            <ToolbarButton onClick={() => execCmd('italic')} title="Italic">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M6 4a1 1 0 011-1h6a1 1 0 110 2H9.328l-1.353 8H10a1 1 0 110 2H4a1 1 0 110-2h2.672L7.977 5H7a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
            </ToolbarButton>
             <ToolbarButton onClick={() => execCmd('underline')} title="Underline">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a1 1 0 00-2 0v6.5A3.5 3.5 0 006.5 14h7a3.5 3.5 0 003.5-3.5V4a1 1 0 10-2 0v6.5a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 015 10.5V4zM4 16a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1z" /></svg>
            </ToolbarButton>
            <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>
            <ToolbarButton onClick={() => execCmd('insertUnorderedList')} title="Bulleted List">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5 10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1 1 0 011-1h6a1 1 0 110 2h-6a1 1 0 01-1-1zm-5 5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1 1 0 011-1h6a1 1 0 110 2h-6a1 1 0 01-1-1zm-5-10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zm5 0a1 1 0 011-1h6a1 1 0 110 2h-6a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
            </ToolbarButton>
            <ToolbarButton onClick={() => execCmd('insertOrderedList')} title="Numbered List">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 5a1 1 0 011-1h8a1 1 0 110 2h-8a1 1 0 01-1-1zm0 5a1 1 0 011-1h8a1 1 0 110 2h-8a1 1 0 01-1-1zm0 5a1 1 0 011-1h8a1 1 0 110 2h-8a1 1 0 01-1-1z" clipRule="evenodd" />
                    <path d="M4.25 4.5a.75.75 0 00-1.5 0v1c0 .414.336.75.75.75h.5a.5.5 0 01.5.5v.5a.5.5 0 001 0v-.5a1.5 1.5 0 00-1.5-1.5h-.5v-1zM3.5 10a.5.5 0 01.5-.5h1a.5.5 0 01.5.5v1a.5.5 0 01-.5.5h-.5a.5.5 0 00-.5.5v.5a.5.5 0 01-1 0v-.5A1.5 1.5 0 013.5 10zM4.5 14a.5.5 0 00-.5.5v.5a.5.5 0 01-1 0v-.5a1.5 1.5 0 011.5-1.5h.5a1.5 1.5 0 011.5 1.5v.5a.5.5 0 01-1 0v-.5a.5.5 0 00-.5-.5h-.5z" />
                </svg>
            </ToolbarButton>
             <div className="h-5 w-px bg-slate-300 dark:bg-slate-600 mx-1"></div>
            <ToolbarButton onClick={addLink} title="Add Link">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" /></svg>
            </ToolbarButton>
            <ToolbarButton onClick={embedImage} title="Embed Image">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M1 5a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2H3a2 2 0 01-2-2V5zm3 1a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5 6.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" clipRule="evenodd" /><path d="M12.5 11.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" /></svg>
            </ToolbarButton>
            <ToolbarButton onClick={embedYouTubeVideo} title="Embed YouTube Video">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
            </ToolbarButton>
            <ToolbarButton onClick={() => execCmd('removeFormat')} title="Clear Formatting">
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
            </ToolbarButton>
        </div>
        <div
            ref={editorRef}
            contentEditable
            onInput={handleInput}
            className="w-full px-4 py-2 min-h-[150px] outline-none placeholder-slate-400 dark:placeholder-slate-400 prose prose-slate dark:prose-invert max-w-none"
            suppressContentEditableWarning
        >
        </div>
    </div>
  );
};

export default WysiwygEditor;