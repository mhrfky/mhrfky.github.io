import React from 'react';
import {AcademicSection, TalentsSection, MatrixSection} from './sections';


// Example App component using the Section class
const App = () => {


  return (
    <>
      {TalentsSection.render()}
      {/* First section */}
      <div style={{
        height: '100vh',
        background: '#f8f8f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1>Scroll Down to See Animation</h1>
      </div>
      {/* First section */}
      <div style={{
        height: '100vh',
        background: '#f8f8f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1>Scroll Down to See Animation</h1>
      </div>
      {AcademicSection.render()}

      {/* First section */}
      <div style={{
        height: '100vh',
        background: '#f8f8f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1>Scroll Down to See Animation</h1>
      </div>
      
      {/* Render the BabylonJS section */}
      {/* {CardSection.render()} */}

      {MatrixSection.render()}      
      {/* Final section */}
      <div style={{
        height: '100vh',
        background: '#f8f8f8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1>Animation Complete</h1>
      </div>
    </>
  );
};

export default App;
