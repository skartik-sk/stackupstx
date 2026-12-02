'use client';

import React, { useEffect, useRef } from 'react';
import Editor, { OnMount, Monaco } from '@monaco-editor/react';
import { registerClarityLanguage, CLARITY_LANGUAGE_ID } from '@/app/lib/clarity-language';

interface ClarityEditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
  height?: string;
  readOnly?: boolean;
  className?: string;
}

export function ClarityEditor({ 
  value, 
  onChange, 
  height = '500px',
  readOnly = false,
  className = ''
}: ClarityEditorProps) {
  const monacoRef = useRef<Monaco | null>(null);

  const handleEditorWillMount = (monaco: Monaco) => {
    monacoRef.current = monaco;
    registerClarityLanguage();
  };

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    // Additional editor configuration if needed
    editor.updateOptions({
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      fontSize: 14,
      lineNumbers: 'on',
      roundedSelection: false,
      scrollbar: {
        vertical: 'visible',
        horizontal: 'visible',
      },
      automaticLayout: true,
    });
  };

  return (
    <div className={`border border-gray-700 rounded-lg overflow-hidden ${className}`}>
      <Editor
        height={height}
        defaultLanguage={CLARITY_LANGUAGE_ID}
        language={CLARITY_LANGUAGE_ID}
        theme="clarity-dark"
        value={value}
        onChange={onChange}
        beforeMount={handleEditorWillMount}
        onMount={handleEditorDidMount}
        options={{
          readOnly,
          minimap: { enabled: true },
          scrollBeyondLastLine: false,
          fontSize: 14,
          lineNumbers: 'on',
          roundedSelection: false,
          scrollbar: {
            vertical: 'visible',
            horizontal: 'visible',
          },
          automaticLayout: true,
          wordWrap: 'on',
          formatOnPaste: true,
          formatOnType: true,
        }}
      />
    </div>
  );
}
