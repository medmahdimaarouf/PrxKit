export interface PrxDataTableCell {
    key: string;
    value: React.ReactNode;
}

export interface PrxDataTableRow {
    key: string;
    cells: PrxDataTableCell[];
    onClick?(): void;
}

export interface PrxDataTableColumn {
    key: string;
    title: React.ReactNode;
    width?: number | string;
    align?: "left" | "center" | "right";
}

export abstract class PrxDataTableAdapter {

    abstract getColumns(): PrxDataTableColumn[];

    abstract getRows(): PrxDataTableRow[];

}