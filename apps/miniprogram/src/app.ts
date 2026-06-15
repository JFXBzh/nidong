import { PropsWithChildren } from "react";
import { useLaunch } from "@tarojs/taro";
import "./app.scss";

function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    console.log("[nidong] miniprogram launched");
  });

  return children;
}

export default App;
