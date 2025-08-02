declare module 'ffjavascript' {
  export function getCurveFromName(name: string): any;
  export class Scalar {
    static e(a: any): any;
    static add(a: any, b: any): any;
    static mul(a: any, b: any): any;
    static pow(a: any, b: any): any;
    static mod(a: any, b: any): any;
    static toString(a: any, radix?: number): string;
    static fromString(s: string, radix?: number): any;
  }
}