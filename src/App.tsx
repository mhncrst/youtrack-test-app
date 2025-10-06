import React from "react";
import { getProjects, getFlag, setFlag, type Project } from "../api";
import Checkbox from "@jetbrains/ring-ui-built/components/checkbox/checkbox";

import '@jetbrains/ring-ui-built/components/style.css';

const App: React.FC = () => {
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [globalFlag, setGlobalFlag] = React.useState<boolean>(false);
  const [projectFlags, setProjectFlags] = React.useState<Record<string, boolean>>({});
  const [loading, setLoading] = React.useState(true);


  React.useEffect(() => {
    (async () => {
      setLoading(true);

      const ps = await getProjects();
      setProjects(ps);

      const flags: Record<string, boolean> = {};
      for (const p of ps) {
        flags[p.id] = await getFlag(p.id);
      }
      setProjectFlags(flags);

      const flag = await getFlag();
      setGlobalFlag(flag);

      setLoading(false);
    })();
  }, []);

  // Toggle global flag
  const onToggleGlobal = async () => {
    const newVal = !globalFlag;
    setGlobalFlag(newVal);
    await setFlag(newVal);
  };

  // Toggle per-project flag
  const toggleProjectFlag = async (projectId: string) => {
    const newVal = !projectFlags[projectId];
    setProjectFlags(prev => ({ ...prev, [projectId]: newVal }));
    await setFlag(newVal, projectId);
  };

  return (
    <div style={{ padding: 20, fontFamily: "Arial, sans-serif", maxWidth: 600, margin: "0 auto" }}>
      <h2>YouTrack Test App</h2>

      {loading ? (
        <div style={{ textAlign: "center", marginTop: 40 }}>Loading…</div>
      ) : (
        <>
          <div style={{ marginBottom: 20 }}>
            <Checkbox
              checked={globalFlag}
              onChange={onToggleGlobal}
            >
              Enable global flag
            </Checkbox>
          </div>

          <h3>Projects</h3>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {projects.map(p => (
              <li key={p.id} style={{ marginBottom: 10, padding: "8px 0" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "14px" }}>
                    {p.name} ({p.id})
                  </span>
                  <Checkbox
                    checked={projectFlags[p.id] || false}
                    onChange={() => toggleProjectFlag(p.id)}
                  >
                    Enable flag
                  </Checkbox>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default App;