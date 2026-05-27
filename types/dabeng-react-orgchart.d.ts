declare module "@dabeng/react-orgchart" {
  import type { ElementType, MouseEvent, ReactElement, Ref } from "react";

  export interface OrgChartHandle {
    expandAllNodes: () => void;
    exportTo: (filename: string, fileextension: "png" | "pdf") => void;
  }

  export interface OrgChartProps<T> {
    datasource: T;
    chartClass?: string;
    containerClass?: string;
    collapsible?: boolean;
    draggable?: boolean;
    multipleSelect?: boolean;
    NodeTemplate?: ElementType<{ nodeData: T }>;
    pan?: boolean;
    zoom?: boolean;
    zoominLimit?: number;
    zoomoutLimit?: number;
    onClickChart?: (event: MouseEvent) => void;
    onClickNode?: (nodeData: T) => void;
    ref?: Ref<OrgChartHandle>;
  }

  function OrgChart<T>(props: OrgChartProps<T>): ReactElement | null;
  export default OrgChart;
}
