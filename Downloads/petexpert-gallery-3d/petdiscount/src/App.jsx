import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { AppointmentProvider } from './components/BookAppointment/BookAppointment.jsx'
import Layout from './components/Layout/Layout.jsx'

import Banner from './components/Banner/Banner.jsx'
import Features from './components/Features/Features.jsx'
import ServiceCards from './components/ServiceCards/ServiceCards.jsx'
import PetShop from './components/PetShop/PetShop.jsx'
import ShoppingBenefits from './components/ShoppingBenefits/ShoppingBenefits.jsx'
import SpecialDiscount from './components/SpecialDiscount/SpecialDiscount.jsx'
import BeingHuman from './components/BeingHuman/BeingHuman.jsx'
import Adoption from './components/Adoption/Adoption.jsx'
import HappyTails from './components/HappyTails/HappyTails.jsx'
import AboutSection from './components/AboutSection/AboutSection.jsx'
import ProfessionalStaff from './components/ProfessionalStaff/ProfessionalStaff.jsx'
import ImpactSupport from './components/ImpactSupport/ImpactSupport.jsx'
import GallerySection from './components/GallerySection/GallerySection.jsx'
import Testimonials from './components/Testimonials/Testimonials.jsx'
import BranchesMap from './components/BranchesMap/BranchesMap.jsx'
import WorkingHours from './components/WorkingHours/WorkingHours.jsx'
import FaqSection from './components/FaqSection/FaqSection.jsx'
import CtaBanner from './components/CtaBanner/CtaBanner.jsx'

import About from './components/About/About.jsx'
import Services from './components/Services/Services.jsx'
import PetHealth from './components/PetHealth/PetHealth.jsx'
import Resources from './components/Resources/Resources.jsx'
import Contact from './components/Contact/Contact.jsx'
import PageHero from './components/PageHero/PageHero.jsx'
import NotFound from './components/NotFound/NotFound.jsx'
import Login from './components/Login/Login.jsx'
import GalleryPage from './components/GalleryPage/GalleryPage.jsx'

// The home page is built from these sections, top to bottom. Reorder or remove any of them.
function Home() {
  return (
    <>
      <Banner />
      <Features />
      <ServiceCards />
      <PetShop />
      <ShoppingBenefits />
      <SpecialDiscount />
      <BeingHuman />
      <Adoption />
      <HappyTails />
      <AboutSection />
      <ProfessionalStaff />
      <ImpactSupport />
      <GallerySection />
      <Testimonials />
      <BranchesMap />
      <WorkingHours />
      <FaqSection />
      <CtaBanner />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppointmentProvider>
        <Routes>
          {/* Login is full screen, so it sits outside the Layout */}
          <Route path="/login" element={<Login />} />

          {/* The 3D gallery is full screen too, so it also sits outside the Layout */}
          <Route path="/gallery" element={<GalleryPage />} />

          {/* Every other page gets the top bar, navbar and footer */}
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/pet-health" element={<PetHealth />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/forgot-password" element={<PageHero title="Forgot password" subtitle="This page will be connected when the backend is ready." />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </AppointmentProvider>
    </BrowserRouter>
  )
}

export default App
