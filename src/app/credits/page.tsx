import type { Metadata } from "next";
import { modelCredits, site } from "@site";
import styles from "./credits.module.css";

export const metadata: Metadata = {
  title: `${site.world.modelCreditsLabel} | ${site.profile.fullName}`,
  description: "Source models, artists and license information for the portfolio’s 3D scene.",
};

export default function CreditsPage() {
  return (
    <main className={styles.page}>
      <a className={styles.back} href="/lab/?view=contact">Back to Contact</a>
      <h1>{site.world.modelCreditsLabel}</h1>
      <p>
        Sketchfab lists these models under{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</a>.
        The static forecourt props also use resized and compressed textures.
      </p>
      <ul className={styles.models}>
        {modelCredits.map(({ title, author, source, use }) => (
          <li key={source}>
            <h2><a href={source}>{title}</a></h2>
            <p>{author} · {use}</p>
          </li>
        ))}
      </ul>
      <p>Source and license documentation is pending for the main car and station.</p>
    </main>
  );
}
