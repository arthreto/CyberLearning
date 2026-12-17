import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { CatalogPage } from './pages/CatalogPage';
import { ExamPage } from './pages/ExamPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { HomePage } from './pages/HomePage';
import { LabsPage } from './pages/LabsPage';
import { LessonPage } from './pages/LessonPage';
import { ModulePage } from './pages/ModulePage';
import { NotFound } from './pages/NotFound';
import { ProgressPage } from './pages/ProgressPage';
import { ReviewPage } from './pages/ReviewPage';
import { SheetPage } from './pages/SheetPage';
import { VulnsPage } from './pages/VulnsPage';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Les leçons restaurent elles-mêmes la position de lecture.
    if (!pathname.includes('/lecon/')) window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <Layout>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/modules" element={<CatalogPage />} />
        <Route path="/module/:moduleId" element={<ModulePage />} />
        <Route path="/module/:moduleId/lecon/:lessonId" element={<LessonPage />} />
        <Route path="/module/:moduleId/examen" element={<ExamPage />} />
        <Route path="/module/:moduleId/fiche" element={<SheetPage />} />
        <Route path="/failles" element={<VulnsPage />} />
        <Route path="/labs" element={<LabsPage />} />
        <Route path="/labs/:widgetId" element={<LabsPage />} />
        <Route path="/revision" element={<ReviewPage />} />
        <Route path="/glossaire" element={<GlossaryPage />} />
        <Route path="/progression" element={<ProgressPage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
