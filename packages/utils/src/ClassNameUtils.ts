export namespace ClassNameUtils {
  type ClassValue = string | number | null | boolean | undefined;
  type ClassArray = ClassValue[];
  type ClassDictionary = Record<string, any>;
  type ClassProp = ClassValue | ClassDictionary | ClassArray;

  export function of(...inputs: ClassProp[]): string {
    const classes: string[] = []

    for (let i = 0; i < inputs.length; i++) {
      const arg: ClassProp = inputs[i]
      if (!arg) continue

      const argType = typeof arg

      if (argType === 'string' || argType === 'number') {
        classes.push(String(arg))
      } else if (Array.isArray(arg)) {
        if (arg.length) {
          const inner = of(...arg)
          if (inner) {
            classes.push(inner)
          }
        }
      } else if (argType === 'object') {
        for (const key in arg as any) {
          if (Object.prototype.hasOwnProperty.call(arg, key) && (arg as ClassDictionary)[key]) {
            classes.push(key)
          }
        }
      }
    }

    return classes.join(' ')
  }


  export function merge(...inputs: ClassProp[]): string {
    return of(...inputs)
  }

  export function conditional(condition: boolean, trueClass: string, falseClass: string = ''): string {
    return condition ? trueClass : falseClass
  }

  export function prefixed(prefix: string, ...inputs: ClassProp[]): string {
    const resolved = of(...inputs)
    if (!resolved) return ''
    return resolved
      .split(/\s+/)
      .map((cls) => `${prefix}-${cls}`)
      .join(' ')
  }
}
