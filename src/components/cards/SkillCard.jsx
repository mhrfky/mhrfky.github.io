import React from 'react';

const SkillCard = ({ icon, title, description }) => {
  return (
    <div className="card skill-card">
      <div className="trait-icon-container">
        {icon}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      
      
      
    </div>
  );
};

export default SkillCard;