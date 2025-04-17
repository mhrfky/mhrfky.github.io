import React from 'react';
import {CardSection} from './sections/Sections';


// Example App component using the Section class
const App = () => {


  return (
    <>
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
      {CardSection.render()}
      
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