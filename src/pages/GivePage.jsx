import { Routes, Route } from 'react-router-dom';
import CategorySelection from '../components/give/CategorySelection';
import ProductForm from '../components/give/ProductForm';

const GivePage = () => {
  return (
    <Routes>
      <Route index element={<CategorySelection />} />
      <Route path="create" element={<ProductForm />} />
    </Routes>
  );
};

export default GivePage;
