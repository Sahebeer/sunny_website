import { site } from "@site";
import styles from "./three-portfolio.module.css";

export function ModelWorkflow() {
  const { title, steps } = site.about.workflow;
  return (
    <aside className={styles.workflowPlate} aria-label={title}>
      <h3>{title}</h3>
      <ol>
        {steps.map(({ label, tool }) => (
          <li key={label}><strong>{label}</strong><span>{tool}</span></li>
        ))}
      </ol>
    </aside>
  );
}
