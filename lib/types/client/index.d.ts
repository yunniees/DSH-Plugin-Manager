/**
 * dsh-plugin-manager — client 端（浏览器）
 * 侧栏 footer 注册「插件管理」入口；点击打开自包含管理面板 + 插件市场（无限滚动）。
 * 纯 vanilla DOM + CSS 变量（--dsw-* 运行时 token），无需 React。
 */
type SlotsApi = {
    inject(key: string, fn: () => unknown): unknown;
    register(opts: Record<string, unknown>, component?: unknown): unknown;
};
type ClientContext = {
    slots: SlotsApi;
    effect(fn: () => unknown, label?: string): void;
};
export declare const inject: string[];
declare global {
    interface Window {
        __ModuleLoader__: {
            load(opts: {
                id: string;
                factory: (require: (id: string) => unknown) => unknown;
            }): void;
        };
    }
}
export declare function apply(ctx: ClientContext): void;
export {};
