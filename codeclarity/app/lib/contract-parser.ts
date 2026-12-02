export interface ParsedFunction {
  name: string;
  access: 'public' | 'read-only' | 'private';
  args: Array<{
    name: string;
    type: string;
  }>;
  returns: string;
}

export interface ParsedContract {
  name: string;
  functions: ParsedFunction[];
  constants: Array<{
    name: string;
    value: string;
  }>;
  dataMaps: Array<{
    name: string;
    keyType: string;
    valueType: string;
  }>;
  dataVars: Array<{
    name: string;
    type: string;
    initialValue: string;
  }>;
}

export function parseContract(contractCode: string): ParsedContract {
  const functions: ParsedFunction[] = [];
  const constants: Array<{ name: string; value: string }> = [];
  const dataMaps: Array<{ name: string; keyType: string; valueType: string }> = [];
  const dataVars: Array<{ name: string; type: string; initialValue: string }> = [];

  // Parse public functions
  const publicFunctionRegex = /\(define-public\s+\(([^)]+)\)\s*([^)]*)\)/g;
  let match;
  while ((match = publicFunctionRegex.exec(contractCode)) !== null) {
    const funcDef = match[1];
    const parts = funcDef.split(/\s+/);
    const name = parts[0];
    const args = parts.slice(1).map(arg => {
      const [argName, argType] = arg.replace(/[()]/g, '').split(/\s+/);
      return { name: argName || '', type: argType || 'principal' };
    }).filter(arg => arg.name);
    
    functions.push({
      name,
      access: 'public',
      args,
      returns: 'response',
    });
  }

  // Parse read-only functions
  const readOnlyFunctionRegex = /\(define-read-only\s+\(([^)]+)\)\s*([^)]*)\)/g;
  while ((match = readOnlyFunctionRegex.exec(contractCode)) !== null) {
    const funcDef = match[1];
    const parts = funcDef.split(/\s+/);
    const name = parts[0];
    const args = parts.slice(1).map(arg => {
      const [argName, argType] = arg.replace(/[()]/g, '').split(/\s+/);
      return { name: argName || '', type: argType || 'principal' };
    }).filter(arg => arg.name);
    
    functions.push({
      name,
      access: 'read-only',
      args,
      returns: 'any',
    });
  }

  // Parse constants
  const constantRegex = /\(define-constant\s+([^\s]+)\s+([^)]+)\)/g;
  while ((match = constantRegex.exec(contractCode)) !== null) {
    constants.push({
      name: match[1],
      value: match[2],
    });
  }

  // Parse data maps
  const mapRegex = /\(define-map\s+([^\s]+)\s+([^)]+)\s+([^)]+)\)/g;
  while ((match = mapRegex.exec(contractCode)) !== null) {
    dataMaps.push({
      name: match[1],
      keyType: match[2],
      valueType: match[3],
    });
  }

  // Parse data vars
  const varRegex = /\(define-data-var\s+([^\s]+)\s+([^\s]+)\s+([^)]+)\)/g;
  while ((match = varRegex.exec(contractCode)) !== null) {
    dataVars.push({
      name: match[1],
      type: match[2],
      initialValue: match[3],
    });
  }

  return {
    name: 'contract',
    functions,
    constants,
    dataMaps,
    dataVars,
  };
}

export function generateUISchema(parsedContract: ParsedContract) {
  return {
    contractName: parsedContract.name,
    tabs: [
      {
        id: 'functions',
        label: 'Functions',
        sections: [
          {
            title: 'Public Functions',
            items: parsedContract.functions.filter(f => f.access === 'public').map(func => ({
              type: 'function-call',
              name: func.name,
              inputs: func.args.map(arg => ({
                name: arg.name,
                type: arg.type,
                placeholder: `Enter ${arg.type}`,
                validation: getValidationForType(arg.type),
              })),
              submitLabel: 'Execute',
              requiresWallet: true,
            })),
          },
          {
            title: 'Read-Only Functions',
            items: parsedContract.functions.filter(f => f.access === 'read-only').map(func => ({
              type: 'query',
              name: func.name,
              inputs: func.args.map(arg => ({
                name: arg.name,
                type: arg.type,
                placeholder: `Enter ${arg.type}`,
                validation: getValidationForType(arg.type),
              })),
              submitLabel: 'Query',
              requiresWallet: false,
            })),
          },
        ],
      },
      {
        id: 'data',
        label: 'Contract Data',
        sections: [
          {
            title: 'Constants',
            items: parsedContract.constants.map(constant => ({
              type: 'display',
              name: constant.name,
              value: constant.value,
            })),
          },
          {
            title: 'Data Variables',
            items: parsedContract.dataVars.map(dataVar => ({
              type: 'data-var',
              name: dataVar.name,
              dataType: dataVar.type,
              currentValue: dataVar.initialValue,
            })),
          },
          {
            title: 'Data Maps',
            items: parsedContract.dataMaps.map(dataMap => ({
              type: 'data-map',
              name: dataMap.name,
              keyType: dataMap.keyType,
              valueType: dataMap.valueType,
            })),
          },
        ],
      },
    ],
  };
}

function getValidationForType(type: string) {
  switch (type) {
    case 'uint':
      return { pattern: '^[0-9]+$', message: 'Must be a positive integer' };
    case 'int':
      return { pattern: '^-?[0-9]+$', message: 'Must be an integer' };
    case 'principal':
      return { pattern: '^S[A-Z0-9]{38,40}$', message: 'Must be a valid Stacks address' };
    case 'bool':
      return { pattern: '^(true|false)$', message: 'Must be true or false' };
    default:
      return null;
  }
}
