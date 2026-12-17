
# 👋 Hi, I'm Ajith Kumar

<div align="center">

### Frontend Developer | AWS Cloud Engineer

Building modern web experiences and scalable cloud solutions.

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github)](https://github.com/ajit2-kumar-0202)
[![Portfolio](https://img.shields.io/badge/Portfolio-0EA5E9?style=for-the-badge&logo=vercel&logoColor=white)](https://github.com/ajit2-kumar-0202/my-portfolio)

</div>

```aura width=1000 height=340
<>
  <style>{`
    @keyframes orbit {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes reverseOrbit {
      from { transform: rotate(360deg); }
      to { transform: rotate(0deg); }
    }
    @keyframes float {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-13px); }
    }
    @keyframes glow {
      0%, 100% { opacity: .3; }
      50% { opacity: 1; }
    }
    #orbit1 {
      transform-origin: 500px 170px;
      animation: orbit 22s linear infinite;
    }
    #orbit2 {
      transform-origin: 500px 170px;
      animation: reverseOrbit 16s linear infinite;
    }
    #float1 { animation: float 4s ease-in-out infinite; }
    #float2 { animation: float 5s ease-in-out infinite 1s; }
    #pulse { animation: glow 3s ease-in-out infinite; }
  `}</style>

  <div style={{
    width:"1000px",height:"340px",
    background:"linear-gradient(130deg,#050816,#101B36,#071827)",
    border:"1px solid #164E78",
    borderRadius:"24px",
    display:"flex",
    flexDirection:"column",
    justifyContent:"center",
    alignItems:"center",
    position:"relative",
    overflow:"hidden",
    gap:"12px"
  }}>
    <svg width="1000" height="340" viewBox="0 0 1000 340"
      style={{position:"absolute",top:0,left:0}}>
      <defs>
        <radialGradient id="backgroundGlow">
          <stop offset="0%" stopColor="#0EA5E9" stopOpacity=".22"/>
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0"/>
        </radialGradient>
        <linearGradient id="ringGradient">
          <stop offset="0%" stopColor="#06B6D4"/>
          <stop offset="50%" stopColor="#6366F1"/>
          <stop offset="100%" stopColor="#06B6D4"/>
        </linearGradient>
      </defs>
      <circle cx="500" cy="170" r="220" fill="url(#backgroundGlow)"/>
      <g id="orbit1">
        <ellipse cx="500" cy="170" rx="340" ry="100"
          fill="none" stroke="url(#ringGradient)"
          strokeWidth="1.5" opacity=".7"/>
      </g>
      <g id="orbit2">
        <ellipse cx="500" cy="170" rx="270" ry="135"
          fill="none" stroke="#38BDF8"
          strokeWidth="1" strokeDasharray="5 12" opacity=".6"/>
      </g>
      <circle id="float1" cx="165" cy="110" r="7" fill="#22D3EE"/>
      <circle id="float2" cx="830" cy="230" r="9" fill="#818CF8"/>
      <circle id="pulse" cx="500" cy="170" r="150"
        fill="none" stroke="#38BDF8" strokeWidth="1"/>
    </svg>

    <div style={{
      color:"#38BDF8",fontSize:"14px",
      letterSpacing:"6px",fontWeight:"bold"
    }}>
      WELCOME TO MY DIGITAL WORLD
    </div>

    <div style={{
      color:"#FFFFFF",fontSize:"55px",
      fontWeight:"bold",letterSpacing:"3px"
    }}>
      AJITH KUMAR
    </div>

    <div style={{
      color:"#CBD5E1",fontSize:"20px",
      letterSpacing:"2px"
    }}>
      FRONTEND ENGINEER  •  AWS CLOUD
    </div>

    <div style={{
      width:"300px",height:"3px",
      background:"linear-gradient(90deg,#06B6D4,#6366F1,#06B6D4)",
      borderRadius:"10px"
    }}/>

    <div style={{color:"#94A3B8",fontSize:"15px"}}>
      Code. Build. Deploy. Innovate.
    </div>
  </div>
</>
```

---

## 👨‍💻 About Me

```aura width=900 height=160
<>
  <style>{`
    @keyframes borderGlow {
      0%,100% { opacity:.45; }
      50% { opacity:1; }
    }
    #about-border { animation:borderGlow 3s ease-in-out infinite; }
  `}</style>
  <div style={{
    width:"900px",height:"160px",
    padding:"22px 30px",
    boxSizing:"border-box",
    background:"#0B1224",
    border:"1px solid #164E78",
    borderRadius:"18px",
    display:"flex",flexDirection:"column",
    justifyContent:"center",gap:"12px",
    position:"relative"
  }}>
    <svg width="900" height="160" viewBox="0 0 900 160"
      style={{position:"absolute",top:0,left:0}}>
      <path id="about-border" d="M18 1 H882 Q899 1 899 18 V142 Q899 159 882 159 H18 Q1 159 1 142 V18 Q1 1 18 1"
        fill="none" stroke="#38BDF8" strokeWidth="1.5"/>
    </svg>
    <div style={{color:"#38BDF8",fontSize:"22px",fontWeight:"bold"}}>
      Building experiences, engineering solutions.
    </div>
    <div style={{color:"#CBD5E1",fontSize:"15px"}}>
      Frontend development • Cloud engineering • DevOps exploration
    </div>
    <div style={{color:"#94A3B8",fontSize:"13px"}}>
      Focused on clean interfaces, scalable systems and continuous learning.
    </div>
  </div>
</>
```

- 💻 2+ years of frontend development experience.
- ⚛️ React.js, TypeScript, JavaScript and modern UI development.
- ☁️ AWS EC2, S3, IAM, VPC and CloudWatch.
- 🚀 Exploring Docker, Jenkins, GitHub Actions and CI/CD.
- 🌊 Interested in WebGL, GLSL shaders and creative development.

---

## 🛠️ Technology Stack

### Frontend Development

<div align="center">

![Frontend](https://skillicons.dev/icons?i=react,ts,js,html,css,vite,redux,materialui)

</div>

### Cloud & DevOps

<div align="center">

![Cloud](https://skillicons.dev/icons?i=aws,docker,jenkins,githubactions,linux,git,github,terraform)

</div>

### Tools

<div align="center">

![Tools](https://skillicons.dev/icons?i=vscode,postman,nodejs,npm,figma)

</div>

---

## ☁️ Cloud & Engineering

```aura width=900 height=230
<>
  <style>{`
    @keyframes dataFlow {
      from { stroke-dashoffset:100; }
      to { stroke-dashoffset:0; }
    }
    #flow1,#flow2 {
      stroke-dasharray:8 8;
      animation:dataFlow 4s linear infinite;
    }
    @keyframes nodeGlow {
      0%,100% { opacity:.5; }
      50% { opacity:1; }
    }
    #cloudNode { animation:nodeGlow 2.5s infinite; }
  `}</style>
  <div style={{
    width:"900px",height:"230px",
    background:"linear-gradient(120deg,#081426,#111C35)",
    border:"1px solid #164E78",borderRadius:"18px",
    display:"flex",flexDirection:"column",
    alignItems:"center",justifyContent:"center",gap:"17px",
    position:"relative"
  }}>
    <div style={{color:"#38BDF8",fontSize:"21px",fontWeight:"bold"}}>
      CLOUD ENGINEERING WORKFLOW
    </div>
    <svg width="820" height="110" viewBox="0 0 820 110">
      <path id="flow1" d="M120 52 H700"
        fill="none" stroke="#38BDF8" strokeWidth="2"/>
      <g id="cloudNode">
        <rect x="10" y="17" width="145" height="70" rx="12"
          fill="#132D4D" stroke="#38BDF8"/>
        <text x="82" y="48" fill="#FFFFFF" fontSize="15" textAnchor="middle">FRONTEND</text>
        <text x="82" y="67" fill="#94A3B8" fontSize="11" textAnchor="middle">React / TypeScript</text>
      </g>
      <rect x="210" y="17" width="145" height="70" rx="12"
        fill="#132D4D" stroke="#818CF8"/>
      <text x="282" y="48" fill="#FFFFFF" fontSize="15" textAnchor="middle">CI / CD</text>
      <text x="282" y="67" fill="#94A3B8" fontSize="11" textAnchor="middle">GitHub Actions</text>
      <rect x="420" y="17" width="145" height="70" rx="12"
        fill="#132D4D" stroke="#38BDF8"/>
      <text x="492" y="48" fill="#FFFFFF" fontSize="15" textAnchor="middle">AWS CLOUD</text>
      <text x="492" y="67" fill="#94A3B8" fontSize="11" textAnchor="middle">EC2 / S3 / IAM</text>
      <rect x="630" y="17" width="145" height="70" rx="12"
        fill="#132D4D" stroke="#34D399"/>
      <text x="702" y="48" fill="#FFFFFF" fontSize="15" textAnchor="middle">MONITORING</text>
      <text x="702" y="67" fill="#94A3B8" fontSize="11" textAnchor="middle">CloudWatch</text>
    </svg>
    <div style={{color:"#94A3B8",fontSize:"13px"}}>
      Design → Develop → Automate → Deploy → Monitor
    </div>
  </div>
</>
```

---

## 🚀 Featured Projects

### 🌊 Creative Ocean Portfolio

**React • TypeScript • WebGL • GLSL**

- Interactive ocean-inspired portfolio.
- Custom shaders and immersive scrolling.
- Creative animations and visual effects.

[View Portfolio](https://github.com/ajit2-kumar-0202/my-portfolio)

### 🍽️ Tazty – Restaurant Partner Platform

**React • TypeScript • Material UI • Axios**

- Restaurant management and order workflows.
- Role-based dashboards and authentication.
- Food commerce frontend development.

### ☁️ AWS Cloud Monitoring Dashboard

**React • TypeScript • AWS**

- Cloud monitoring dashboard concept.
- Infrastructure metrics visualization.
- Modern SaaS dashboard interface.

---

## 📊 GitHub Analytics

<div align="center">

![GitHub Stats](https://github-readme-stats.vercel.app/api?username=ajit2-kumar-0202&show_icons=true&theme=tokyonight&hide_border=true&rank_icon=github)

![Top Languages](https://github-readme-stats.vercel.app/api/top-langs/?username=ajit2-kumar-0202&layout=compact&theme=tokyonight&hide_border=true)

![GitHub Streak](https://streak-stats.demolab.com?user=ajit2-kumar-0202&theme=tokyonight&hide_border=true)

</div>

---

## 📈 Contribution Activity

<div align="center">

![Activity Graph](https://github-readme-activity-graph.vercel.app/graph?username=ajit2-kumar-0202&theme=tokyo-night&hide_border=true)

</div>

---

## 🤝 Connect With Me

<div align="center">

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github)](https://github.com/ajit2-kumar-0202)

[![Portfolio](https://img.shields.io/badge/Portfolio-0EA5E9?style=for-the-badge&logo=vercel)](https://github.com/ajit2-kumar-0202/my-portfolio)

</div>

```aura width=900 height=170
<>
  <style>{`
    @keyframes footerWave {
      0%,100% { transform:translateY(0px); }
      50% { transform:translateY(-8px); }
    }
    #footer1 { animation:footerWave 4s ease-in-out infinite; }
  `}</style>
  <div style={{
    width:"900px",height:"170px",
    background:"linear-gradient(120deg,#071827,#101B36,#071827)",
    border:"1px solid #164E78",borderRadius:"18px",
    display:"flex",flexDirection:"column",
    alignItems:"center",justifyContent:"center",gap:"15px"
  }}>
    <svg width="900" height="45" viewBox="0 0 900 45">
      <path id="footer1" d="M0 25 Q110 -5 220 25 T440 25 T660 25 T900 25"
        fill="none" stroke="#38BDF8" strokeWidth="2"/>
    </svg>
    <div style={{color:"#FFFFFF",fontSize:"25px",fontWeight:"bold"}}>
      KEEP BUILDING. KEEP EXPLORING.
    </div>
    <div style={{color:"#38BDF8",fontSize:"14px",letterSpacing:"4px"}}>
      CODE • CLOUD • CREATE
    </div>
  </div>
</>
```

<div align="center">

⭐ Thanks for visiting my profile!

</div>
