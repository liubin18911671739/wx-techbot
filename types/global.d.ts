// types/global.d.ts

// 微信小程序全局类型声明
declare const wx: any;
declare const getApp: () => any;
declare const Page: (options: any) => void;
declare const Component: (options: any) => void;
declare const App: (options: any) => void;
declare const Behavior: (options: any) => void;

// Node.js require 类型声明
declare const require: (module: string) => any;

// 全局变量
declare const app: any;
declare const appInstance: any;