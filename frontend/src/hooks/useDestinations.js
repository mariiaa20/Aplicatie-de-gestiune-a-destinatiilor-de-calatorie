import { useEffect, useState } from "react";
import {
  createDestination,
  deleteDestination,
  fetchCategories,
  fetchDestinations,
  updateDestination
} from "../api.js";

// The list of destinations and everything that changes it, the same code App had in stage 7.
// Layout calls it once and passes the result to every page through <Outlet context>,
// so the list is loaded once and the globe, the list and Get inspired always show the same data.
// Etapa 11: lista e a celui din cont. signedIn = false (nimeni în cont): lista rămâne goală
// și nu se cere nimic serverului. Layout dă componentei care cheamă hook-ul un key cu id-ul
// utilizatorului, așa că la schimbarea contului totul pornește de la zero.
export default function useDestinations(signedIn = true) {
  // The list starts empty, because the data comes from the server
  const [destinations, setDestinations] = useState([]);
  // Etapa 10: categoriile din baza de date, pentru formularul de adăugare și de editare
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(signedIn);
  const [error, setError] = useState(null);
  // the last destination deleted, kept for a few seconds so it can be brought back
  const [lastDeleted, setLastDeleted] = useState(null); // { item, index }

  // Runs once, after the first render
  useEffect(() => {
    if (!signedIn) return undefined;
    let ignore = false; // no state is set if the page closed in the meantime

    // load is declared inside, because the function given to useEffect cannot be async
    async function load() {
      try {
        // cele două cereri pleacă în paralel: una după alta, pagina s-ar încărca mai încet
        const [data, categoryRows] = await Promise.all([fetchDestinations(), fetchCategories()]);
        if (!ignore) {
          setDestinations(data);
          setCategories(categoryRows);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [signedIn]);

  // Stage 7: server first, then state. Only what was saved reaches the screen,
  // and the id comes from the server, it is not made up here.
  // No try: the error goes back to the form, which shows it next to the fields.
  async function addDestination(details) {
    const created = await createDestination({ visited: false, rating: 0, ...details });
    setDestinations((prev) => [...prev, created]);
    setError(null);
  }

  // "Get inspired" has no form of its own, so a failed save is shown on the page
  // returns true when it was saved, so the page can put its stamp on
  async function addSuggestion(details) {
    try {
      await addDestination(details);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  // PATCH sends only what changed; the list then takes the object the server returned
  async function changeDestination(id, changes) {
    try {
      const updated = await updateDestination(id, changes);
      setDestinations((prev) => prev.map((dest) => (dest.id === id ? updated : dest)));
      setError(null);
      return updated; // the detail page shows the saved version
    } catch (err) {
      setError(err.message);
    }
  }

  // Etapa 10: formularul de editare de pe pagina de detaliu. Spre deosebire de
  // changeDestination, eroarea nu e prinsă aici: ajunge la formular, care o arată lângă câmpuri.
  async function editDestination(id, changes) {
    const updated = await updateDestination(id, changes);
    setDestinations((prev) => prev.map((dest) => (dest.id === id ? updated : dest)));
    setError(null);
    return updated;
  }

  // The current value is read from the list, because PATCH sends only { visited }
  function toggleVisited(id) {
    const dest = destinations.find((d) => d.id === id);
    if (dest) return changeDestination(id, { visited: !dest.visited });
  }

  const rateDestination = (id, rating) => changeDestination(id, { rating });

  // Deleting really deletes on the server, at once. The copy kept in lastDeleted
  // lets "Undo" send it back with the same id, so its links still work.
  async function removeDestination(id) {
    const index = destinations.findIndex((d) => d.id === id);
    try {
      await deleteDestination(id);
      setDestinations((prev) => prev.filter((dest) => dest.id !== id));
      setLastDeleted(index === -1 ? null : { item: destinations[index], index });
      setError(null);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function undoDelete() {
    if (!lastDeleted) return;
    const { item, index } = lastDeleted;
    setLastDeleted(null);
    try {
      const restored = await createDestination(item);
      // back in the same place in the list
      setDestinations((prev) => [...prev.slice(0, index), restored, ...prev.slice(index)]);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  const forgetDeleted = () => setLastDeleted(null);

  return {
    destinations,
    categories,
    loading,
    error,
    addDestination,
    addSuggestion,
    changeDestination,
    editDestination,
    toggleVisited,
    rateDestination,
    removeDestination,
    lastDeleted,
    undoDelete,
    forgetDeleted
  };
}
