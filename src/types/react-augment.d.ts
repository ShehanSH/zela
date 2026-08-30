import "react";

// React 18 passes lowercase `fetchpriority` through to the DOM, but its types
// only ship the React 19 camelCase name.
declare module "react" {
  interface ImgHTMLAttributes<T> {
    fetchpriority?: "high" | "low" | "auto";
  }
}
