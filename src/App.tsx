import { BrowserRouter, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Daily } from './pages/Daily';
import { Home } from './pages/Home';
import { HowTo, NotFound } from './pages/HowTo';
import { Play, PlayPicker } from './pages/Play';
import { Stats } from './pages/Stats';

function PlayRoute() {
  const { mode } = useParams();
  return <Play key={mode} />;
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="play" element={<PlayPicker />} />
          <Route path="play/:mode" element={<PlayRoute />} />
          <Route path="daily" element={<Daily />} />
          <Route path="stats" element={<Stats />} />
          <Route path="how-to-play" element={<HowTo />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
