import { Router, Switch, Route } from "wouter";
import { useHashLocation } from "wouter/use-hash-location";
import WorkshopSelection from "@/pages/workshop-selection";
import WorkshopPagina from "@/pages/workshop";
import NotFound from "@/pages/not-found";

// Het adres na het hekje kiest de pagina: …/#/ is het startscherm, …/#/goodcook opent GoodCook meteen.
// Zo kan elke presentatie rechtstreeks naar haar eigen workshop linken.
export default function App() {
  return (
    <Router hook={useHashLocation}>
      <Switch>
        <Route path="/" component={WorkshopSelection} />
        <Route path="/:workshop">{(params) => <WorkshopPagina key={params.workshop} workshopId={params.workshop} />}</Route>
        <Route component={NotFound} />
      </Switch>
    </Router>
  );
}
