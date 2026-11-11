import React from "react";
import { LoaderStyle } from "../style/loader.style";

export interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  isLoading: boolean;
  message?: string;
  children?: React.ReactNode;
}
export function PrxLoader(props: LoaderProps) {
  // Define styles as an object

  if (props.isLoading) {
    return (
      <div style={LoaderStyle.container as React.CSSProperties}>
        <div style={LoaderStyle.message}>
          <h3>{props.message}</h3>
        </div>
      </div>
    );
  }

  return <>{props.children}</>;
}
