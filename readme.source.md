<div align="center">

# AJITH KUMAR

### Frontend Developer | AWS Cloud Engineer

</div>

```aura width=900 height=280
<>
  <style>{`
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-14px); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 0.3; }
      50% { opacity: 0.9; }
    }
    #orb1 { animation: float 4s ease-in-out infinite; }
    #orb2 { animation: float 5s ease-in-out infinite; }
    #glow { animation: pulse 3s ease-in-out infinite; }
  `}</style>
  <div style={{
    width: "900px",
    height: "280px",
    background: "linear-gradient(135deg, #070B19, #101B35, #071827)",
    borderRadius: "22px",
    border: "1px solid #164E78",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
    flexDirection: "column",
    gap: "15px"
  }}>
    <svg width="900" height="280" viewBox="0 0 900 280"
      style={{position:"absolute",top:0,left:0}}>
      <circle id="orb1" cx="100" cy="65" r="75"
        fill="#0EA5E9" opacity="0.12"/>
      <circle id="orb2" cx="790" cy="220" r="100"
        fill="#6366F1" opacity="0.15"/>
      <circle id="glow" cx="450" cy="140" r="160"
        fill="none" stroke="#38BDF8" strokeWidth="1"/>
    </svg>
    <div style={{
      color:"#38BDF8",
      fontSize:"15px",
      letterSpacing:"5px"
    }}>
      HELLO WORLD • WELCOME TO MY PROFILE
    </div>
    <div style={{
      color:"#FFFFFF",
      fontSize:"49px",
      fontWeight:"bold",
      letterSpacing:"2px"
    }}>
      AJITH KUMAR
    </div>
    <div style={{
      color:"#CBD5E1",
      fontSize:"19px"
    }}>
      FRONTEND ENGINEER  /  AWS CLOUD
    </div>
    <div style={{
      width:"280px",
      height:"3px",
      background:"linear-gradient(90deg, #06B6D4, #6366F1)"
    }}/>
    <div style={{color:"#94A3B8",fontSize:"14px"}}>
      Building • Learning • Engineering
    </div>
  </div>
</>