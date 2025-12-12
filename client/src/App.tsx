import { Switch, Route } from "wouter";
import Dashboard from "@/pages/dashboard";

function App() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route component={Dashboard} />
    </Switch>
  );
}

export default App;
