import { Navigate, Route, Routes } from "react-router-dom";
import { MarketingLayout } from "./components/MarketingLayout";
import { ScrollToTop } from "./components/ScrollToTop";
import { SeoHead } from "./components/SeoHead";
import { About } from "./pages/About";
import { Contact } from "./pages/Contact";
import { Copyright } from "./pages/Copyright";
import { Home } from "./pages/Home";
import { PhotoAdmin } from "./pages/PhotoAdmin";
import { Privacy } from "./pages/Privacy";
import { Projects } from "./pages/Projects";
import { Review } from "./pages/Review";
import { SeoKeywords } from "./pages/SeoKeywords";
import { Services } from "./pages/Services";
import { Testimonials } from "./pages/Testimonials";

export default function App() {
  return (
    <>
      <SeoHead />
      <ScrollToTop />
      <Routes>
        <Route path="/office/photos" element={<PhotoAdmin />} />
        <Route path="/employee/*" element={<Navigate to="/" replace />} />
        <Route path="/employee" element={<Navigate to="/" replace />} />

        <Route element={<MarketingLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/about" element={<About />} />
          <Route path="/testimonials" element={<Testimonials />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/copyright" element={<Copyright />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/review" element={<Review />} />
          <Route path="/southeast-texas-construction" element={<SeoKeywords />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
