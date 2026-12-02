import * as monaco from 'monaco-editor';

export const CLARITY_LANGUAGE_ID = 'clarity';

export const clarityLanguageDefinition: monaco.languages.IMonarchLanguage = {
  defaultToken: '',
  tokenPostfix: '.clar',
  
  keywords: [
    'define-constant', 'define-data-var', 'define-fungible-token', 'define-map',
    'define-non-fungible-token', 'define-private', 'define-public', 'define-read-only',
    'define-trait', 'impl-trait', 'use-trait', 'let', 'if', 'begin', 'asserts!',
    'try!', 'unwrap!', 'unwrap-panic', 'unwrap-err!', 'unwrap-err-panic',
    'match', 'ok', 'err', 'none', 'some', 'and', 'or', 'not', 'is-ok', 'is-err',
    'is-none', 'is-some', 'filter', 'map', 'fold', 'append', 'concat', 'as-max-len?'
  ],
  
  builtins: [
    'tx-sender', 'contract-caller', 'block-height', 'burn-block-height',
    'stx-liquid-supply', 'is-in-regtest', 'stx-account', 'stx-burn?',
    'stx-transfer?', 'ft-transfer?', 'nft-transfer?', 'ft-mint?', 'nft-mint?',
    'ft-burn?', 'nft-burn?', 'ft-get-balance', 'nft-get-owner?', 'map-get?',
    'map-set', 'map-insert', 'map-delete', 'var-get', 'var-set', 'to-int',
    'to-uint', 'buff', 'string-ascii', 'string-utf8', 'principal', 'response'
  ],
  
  operators: [
    '+', '-', '*', '/', '<', '<=', '>', '>=', '=', 'mod', 'pow', 'xor',
    'and', 'or', 'not', 'is-eq', 'is-some', 'is-none', 'is-ok', 'is-err'
  ],
  
  // C# style strings
  escapes: /\\\\(?:[abfnrtv\\\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,
  
  tokenizer: {
    root: [
      // Comments
      [/;;.*$/, 'comment'],
      
      // Whitespace
      [/[ \\t\\r\\n]+/, ''],
      
      // Keywords
      [/\\b(define-constant|define-data-var|define-fungible-token|define-map|define-non-fungible-token|define-private|define-public|define-read-only|define-trait|impl-trait|use-trait)\\b/, 'keyword.declaration'],
      [/\\b(let|if|begin|asserts!|try!|unwrap!|unwrap-panic|unwrap-err!|unwrap-err-panic|match|and|or|not)\\b/, 'keyword.control'],
      [/\\b(ok|err|none|some|true|false)\\b/, 'keyword.constant'],
      
      // Built-in functions
      [/\\b(tx-sender|contract-caller|block-height|burn-block-height|stx-liquid-supply|is-in-regtest)\\b/, 'support.function'],
      [/\\b(stx-account|stx-burn\\?|stx-transfer\\?|ft-transfer\\?|nft-transfer\\?|ft-mint\\?|nft-mint\\?|ft-burn\\?|nft-burn\\?)\\b/, 'support.function'],
      [/\\b(ft-get-balance|nft-get-owner\\?|map-get\\?|map-set|map-insert|map-delete|var-get|var-set)\\b/, 'support.function'],
      [/\\b(to-int|to-uint|buff|string-ascii|string-utf8|principal|response)\\b/, 'support.function'],
      
      // Numbers
      [/\\bu[0-9]+\\b/, 'number.uint'],
      [/\\b[0-9]+\\b/, 'number.int'],
      [/\\b0x[0-9a-fA-F]+\\b/, 'number.hex'],
      
      // Strings
      [/"([^"\\\\]|\\\\\\.)*$/, 'string.invalid'],  // non-terminated string
      [/"/, 'string', '@string'],
      
      // Principals
      [/'[A-Z0-9]{28,41}(\\.[a-zA-Z][a-zA-Z0-9-]*)?/, 'string.principal'],
      
      // Operators
      [/[+\\-*\\/<>=]/, 'operator'],
      
      // Delimiters
      [/[(){}\\[\\]]/, '@brackets'],
      
      // Identifiers
      [/[a-zA-Z_][a-zA-Z0-9_\\-\\?!]*/, 'identifier'],
    ],
    
    string: [
      [/[^\\\\"]+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/\\\\\\./, 'string.escape.invalid'],
      [/"/, 'string', '@pop']
    ],
  },
};

export const clarityTheme: monaco.editor.IStandaloneThemeData = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'keyword.declaration', foreground: 'C586C0' },
    { token: 'keyword.control', foreground: 'C586C0' },
    { token: 'keyword.constant', foreground: '569CD6' },
    { token: 'support.function', foreground: 'DCDCAA' },
    { token: 'string', foreground: 'CE9178' },
    { token: 'string.principal', foreground: 'CE9178' },
    { token: 'number', foreground: 'B5CEA8' },
    { token: 'number.uint', foreground: 'B5CEA8' },
    { token: 'number.int', foreground: 'B5CEA8' },
    { token: 'number.hex', foreground: 'B5CEA8' },
    { token: 'comment', foreground: '6A9955' },
    { token: 'operator', foreground: 'D4D4D4' },
    { token: 'identifier', foreground: '9CDCFE' },
  ],
  colors: {
    'editor.background': '#1E1E1E',
    'editor.foreground': '#D4D4D4',
    'editorLineNumber.foreground': '#858585',
    'editorCursor.foreground': '#AEAFAD',
    'editor.selectionBackground': '#264F78',
    'editor.inactiveSelectionBackground': '#3A3D41',
  }
};

export function registerClarityLanguage() {
  // Register the language
  monaco.languages.register({ id: CLARITY_LANGUAGE_ID });
  
  // Register the language definition
  monaco.languages.setMonarchTokensProvider(CLARITY_LANGUAGE_ID, clarityLanguageDefinition);
  
  // Register the theme
  monaco.editor.defineTheme('clarity-dark', clarityTheme);
  
  // Configure language features
  monaco.languages.setLanguageConfiguration(CLARITY_LANGUAGE_ID, {
    comments: {
      lineComment: ';;',
    },
    brackets: [
      ['(', ')'],
      ['{', '}'],
      ['[', ']'],
    ],
    autoClosingPairs: [
      { open: '(', close: ')' },
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '"', close: '"' },
    ],
    surroundingPairs: [
      { open: '(', close: ')' },
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '"', close: '"' },
    ],
  });
}
