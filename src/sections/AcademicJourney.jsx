// src/pages/AcademicJourney.js
import React from 'react';
import IntroSection from './AcademicSection/Section0_Intro';
import HighSchoolSection from './AcademicSection/Section1_Highschool';
import BogaziciSection from './AcademicSection/Section2_Bogazici';
import TUMSection from './AcademicSection/Section3_TUM';
import ThesisSection from './AcademicSection/Section4_MsThesis';
import SummarySection from './AcademicSection/Section5_Conclusion';

const AcademicJourney = () => {
  return (
    <div id = "academic-journey" className="academic-journey">
      {/* Introduction Section */}
      <IntroSection />
      
      {/* High School Section */}
      <HighSchoolSection />
      
      {/* Bogazici University Section */}
      <BogaziciSection />
      
      {/* TUM Section */}
      <TUMSection />
      
      {/* Thesis Section */}
      {/* <ThesisSection /> */}
      
      {/* Summary Section */}
      <SummarySection />
      
      {/* Scroll to Top Button */}
      <button 
        className="scroll-to-top" 
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        ↑
      </button>
    </div>
  );
};

export default AcademicJourney;