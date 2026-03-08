import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface HaptaRow {
    month: string;
    hapta: string;
    winner: string;
    lagdi: string;
}
export interface backendInterface {
    getRows(): Promise<Array<HaptaRow>>;
    resetRows(): Promise<void>;
    saveRows(newRows: Array<HaptaRow>): Promise<void>;
}
