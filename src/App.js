import { App, View } from "framework7-react";
import TabPage from "./pages/TabPage";

const f7params = {
  name: "Vocab App",
  view: {
    browserHistory: true,
  },
  routes: [
    {
      path: "/",
      component: TabPage,
    },
  ],
};

export default function () {
  return (
    <App theme="auto" {...f7params}>
      <View main url="/" />
    </App>
  );
}
