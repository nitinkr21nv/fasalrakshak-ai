import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Shell } from '../components/layout/Shell';
import { CropDoctorPage } from '../features/diagnosis/CropDoctorPage';
import { LocalShopsPreview } from '../features/shops/LocalShopsPreview';
import { CropsGuidePage } from '../features/knowledge/CropsGuidePage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<CropDoctorPage />} />
          <Route path="/shops" element={<LocalShopsPreview />} />
          <Route path="/guide" element={<CropsGuidePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
