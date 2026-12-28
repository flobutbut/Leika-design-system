<script lang="ts">
  /** Page de démonstration : chaque composant dans ses états, et les jetons. */
  import tokens from '../../tokens/tokens.json';
  import {
    Avatar, Button, Checkbox, Chip, Divider, Feedback, Icon, InlineField, InlineList, ListHeader, ListItem, Menu,
    MenuOption, SearchField, SegmentedControl, Select, Switch, Tabs, Tag, TextField, Toast, TreeRow,
    Wordmark, ACCENTS, ICONS, type IconName,
  } from '../lib';
  const iconNames = Object.keys(ICONS) as IconName[];

  const variants = ['primary', 'secondary', 'tertiary', 'ghost', 'danger'] as const;
  const sizes = ['large', 'default', 'compact'] as const;

  const etapes = [
    { value: 'qualifier', label: 'À qualifier' },
    { value: 'prete', label: 'Prête' },
    { value: 'contact', label: 'Contact engagé' },
    { value: 'echange', label: 'En échange' },
    { value: 'entretiens', label: 'Entretiens' },
  ];

  let vue = $state('kanban');
  let onglet = $state('journal');
  let fichiers = $state([
    { value: 'atelier', label: 'Atelier Fictif' },
    { value: 'nuage', label: 'Nuage Démo' },
    { value: 'boussole', label: 'Boussole Data' },
  ]);
  let fichier = $state('atelier');
  let etape = $state('contact');
  let recherche = $state('');
  let remote = $state(true);
  let ecartees = $state(false);
  let coche = $state(true);
  let ouvert = $state(true);

  // Thème de la page : suit le système, ou forcé par data-theme sur <html>.
  const themes = [
    { value: 'system', label: 'Système' },
    { value: 'light', label: 'Clair' },
    { value: 'dark', label: 'Sombre' },
  ];
  let theme = $state('system');
  $effect(() => {
    if (theme === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.dataset.theme = theme;
  });

  // Famille de couleurs de la page : data-accent sur <html>.
  const accents = ACCENTS.map((a) => ({ value: a.id, label: a.label }));
  let accent = $state('black');
  $effect(() => {
    document.documentElement.dataset.accent = accent;
  });

  type Leaf = { $value: unknown; $description?: string; $extensions?: { dark?: string } };
  function flatten(node: Record<string, unknown>, path: string[] = []): [string, Leaf][] {
    if ('$value' in node) return [[path.join('-'), node as Leaf]];
    return Object.entries(node)
      .filter(([k]) => !k.startsWith('$'))
      .flatMap(([k, v]) => flatten(v as Record<string, unknown>, [...path, k]));
  }
  const colors = flatten(tokens.color as Record<string, unknown>);
</script>

<header class="top">
  <Wordmark />
  <span class="muted">Jetons et composants de base · v0.1</span>
  <SegmentedControl class="accent" label="Famille de couleurs" segments={accents} bind:value={accent} />
  <SegmentedControl label="Thème" segments={themes} bind:value={theme} />
</header>

<main>
  <section>
    <h2>Boutons</h2>
    {#each sizes as size (size)}
      <div class="row">
        {#each variants as variant (variant)}
          <Button {variant} {size}>{#snippet icon()}<Icon name="plus" />{/snippet}Ajouter</Button>
        {/each}
        <Button variant="tertiary" {size} pressed>Kanban</Button>
        <Button variant="danger" {size} pressed>Écartée</Button>
        <Button {size} disabled>Désactivé</Button>
        <Button variant="secondary" {size} indicator="Tes critères ont changé depuis la dernière recherche.">Relancer</Button>
        {#if size !== 'large'}
          <Button variant="ghost" {size} aria-label="Fermer">{#snippet icon()}<Icon name="close" />{/snippet}</Button>
        {/if}
      </div>
    {/each}
  </section>

  <section>
    <h2>Saisie</h2>
    <div class="grid">
      <TextField label="Entreprise" value="Atelier Fictif" />
      <TextField placeholder="Intitulé du poste" />
      <TextField label="Salaire" value="40 k€" error="Sous le plancher de 45 k€." />
      <TextField label="Désactivé" value="—" disabled />
      <TextField variant="filled" label="Remote" value="Europe, préférence France" />
      <TextField variant="filled" size="compact" labelPlacement="inline" label="Priorité" value="A" />
      <TextField size="compact" placeholder="Compact" />
      <TextField multiline placeholder="Notes de l'entretien" />
      <SearchField bind:value={recherche} placeholder="Rechercher une piste" />
      <SearchField variant="filled" size="compact" />
      <Select label="Étape" options={etapes} bind:value={etape} />
      <Select placeholder="Choisir une étape" options={etapes} value="" />
      <Select variant="filled" size="compact" labelPlacement="inline" label="Étape" options={etapes} value="prete" />
      <Select variant="ghost" options={etapes} value="echange" />
      <Select size="large" placeholder="Sélectionner des catégories" options={etapes} value="" error="Sélectionnez une catégorie." />
      <Select label="Désactivé" options={etapes} value="prete" disabled />
    </div>
  </section>

  <section>
    <h2>Édition sur place</h2>
    <div class="grid">
      <InlineField label="Note" value="Survole ce texte, puis clique : il se corrige là où il se lit, et sa place suit ce que tu écris." />
      <InlineField label="Texte vide" placeholder="Ajouter une note" />
      <InlineField label="Lecture seule" value="Lecture seule : rien au survol." readonly />
      <InlineList label="Sujet" items={['Comment ils décident', 'La place du design']} placeholder="Ajouter un sujet" max={6} />
    </div>
  </section>

  <section>
    <h2>Choix</h2>
    <div class="row">
      <Switch bind:checked={remote}>Full remote uniquement</Switch>
      <Switch size="small" bind:checked={ecartees}>Afficher les écartées</Switch>
      <Switch disabled>Désactivé</Switch>
    </div>
    <div class="row">
      <Checkbox bind:checked={coche}>Candidature envoyée</Checkbox>
      <Checkbox>Relance faite</Checkbox>
      <Checkbox indeterminate>Déjà acquis</Checkbox>
      <Checkbox disabled>Désactivé</Checkbox>
    </div>
    <div class="row">
      <SegmentedControl
        label="Vue"
        bind:value={vue}
        segments={[
          { value: 'decisions', label: 'Décisions' },
          { value: 'kanban', label: 'Kanban' },
          { value: 'frise', label: 'Frise' },
          { value: 'liste', label: 'Liste' },
        ]}
      />
    </div>
    <div class="row spaced">
      <SegmentedControl
        variant="outline"
        label="Vue, sur le canevas"
        bind:value={vue}
        segments={[
          { value: 'decisions', label: 'Décisions' },
          { value: 'kanban', label: 'Kanban' },
          { value: 'frise', label: 'Frise' },
          { value: 'liste', label: 'Liste' },
        ]}
      />
    </div>
  </section>

  <section>
    <h2>Statuts</h2>
    <div class="row">
      <Chip>DevOps</Chip>
      <Chip variant="outline">Lyon</Chip>
      <Chip variant="outline-strong">CDI</Chip>
      <Chip variant="strong">Lead</Chip>
      <Chip variant="outline" onremove={() => {}}>Remote</Chip>
    </div>
    {#each ['sm', 'md'] as const as size (size)}
      <div class="row">
        <Tag {size}>À qualifier</Tag>
        <Tag {size} variant="accent">Prête</Tag>
        <Tag {size} variant="success">Chez eux</Tag>
        <Tag {size} variant="warning">Relance due</Tag>
        <Tag {size} variant="error">Refusée</Tag>
      </div>
    {/each}
    <div class="stack">
      <Feedback kind="error">
        La lecture des mails a échoué : connexion à Gmail expirée.
        {#snippet action()}<Button variant="ghost" size="compact">Réessayer</Button>{/snippet}
      </Feedback>
      <Feedback kind="loading">Vérification des offres en cours…</Feedback>
      <Feedback kind="success">12 offres vérifiées, 1 fermée depuis hier.</Feedback>
    </div>
    <div class="stack">
      <Toast kind="loading" title="Portrait de Nuage Démo en cours">L'IA cherche sur le web, compte une à deux minutes.</Toast>
      <Toast kind="success" title="Portrait de Nuage Démo prêt" onclose={() => {}}>
        {#snippet action()}<Button variant="secondary" size="compact">Ouvrir la fiche</Button>{/snippet}
      </Toast>
      <Toast kind="error" title="La lecture de l'offre a échoué" onclose={() => {}}>Crédit API épuisé.</Toast>
    </div>
  </section>

  <section>
    <h2>Navigation</h2>
    <Tabs
      label="Sections de la fiche"
      bind:value={onglet}
      tabs={[
        { value: 'journal', label: 'Journal', count: 8 },
        { value: 'offre', label: 'Offre' },
        { value: 'contacts', label: 'Contacts', count: 2 },
      ]}
    />
    <div class="spaced">
      <Tabs
        label="Fiches ouvertes"
        variant="files"
        idPrefix="fichier"
        bind:value={fichier}
        tabs={fichiers}
        onclose={(v) => (fichiers = fichiers.filter((f) => f.value !== v))}
      />
    </div>
    <div class="columns">
      <div class="panel">
        <ListHeader title="Contact engagé" count={3}>
          {#snippet action()}<Button variant="ghost" size="compact" aria-label="Ajouter une piste">{#snippet icon()}<Icon name="plus" />{/snippet}</Button>{/snippet}
        </ListHeader>
        <Divider />
        <TreeRow expanded={ouvert} ontoggle={() => (ouvert = !ouvert)} detail="14">Pistes actives</TreeRow>
        {#if ouvert}
          <TreeRow depth={1} selected detail="A+">Nuage Démo</TreeRow>
          <TreeRow depth={1} detail="A">Atelier Fictif</TreeRow>
          <TreeRow depth={1} detail="A">Boussole Data</TreeRow>
        {/if}
        <TreeRow expanded={false} detail="5">Écartées</TreeRow>
      </div>
      <div class="panel">
        <ListItem title="Atelier Fictif" subtitle="Lead Product Designer · remote Europe" active>
          {#snippet trailing()}<Tag variant="success">Chez eux</Tag>{/snippet}
        </ListItem>
        <ListItem title="Boussole Data" subtitle="Senior Product Designer · 50–60 k€">
          {#snippet trailing()}<Tag variant="warning">Relance due</Tag>{/snippet}
        </ListItem>
      </div>
      <Menu label="Changer d'étape">
        <MenuOption description="Candidature ou invitation envoyée" active>Contact engagé</MenuOption>
        <MenuOption description="Premier échange réel">En échange</MenuOption>
        <MenuOption description="Dont exercice ou étude de cas">Entretiens</MenuOption>
      </Menu>
    </div>
    <div class="row">
      {#each ['neutral', 'blue', 'green', 'amber', 'red'] as const as color (color)}
        <Avatar name="Camille Exemple" {color} />
      {/each}
      {#each ['neutral', 'blue', 'green', 'amber', 'red'] as const as color (color)}
        <Avatar name="Alex Modèle" {color} size="compact" />
      {/each}
      <Avatar name="Svelte" shape="square" src="https://svelte.dev/favicon.png" />
      <Avatar name="Logo absent" shape="square" src="https://exemple.invalid/logo.png" />
    </div>
  </section>

  <section>
    <h2>Icônes · Material Symbols Rounded</h2>
    <div class="icons">
      {#each iconNames as name (name)}
        <div class="icon-cell"><Icon {name} size={24} /><span class="muted">{name}</span></div>
      {/each}
    </div>
  </section>

  <section>
    <h2>Familles de couleurs</h2>
    <div class="families">
      {#each ACCENTS as a (a.id)}
        <div class="family" data-accent={a.id}>
          <strong>{a.label}</strong>
          <div class="row">
            <Button variant="primary" size="compact">Enregistrer</Button>
            <Button variant="secondary" size="compact">Annuler</Button>
          </div>
          <div class="row"><Switch size="small" checked>Activé</Switch><Checkbox checked>Fait</Checkbox></div>
          <ListItem title="Atelier Fictif" subtitle="Ligne sélectionnée" active />
        </div>
      {/each}
    </div>
  </section>

  <section>
    <h2>Couleurs</h2>
    <div class="swatches">
      {#each colors as [name, token] (name)}
        <div class="swatch">
          <span class="chip" style:background={`var(--${name})`}></span>
          <code>--{name.replace(/^(background|foreground|border|shadow|palette)/, '$1')}</code>
          <span class="muted">{token.$value}{token.$extensions?.dark ? ` · ${token.$extensions.dark}` : ''}</span>
        </div>
      {/each}
    </div>
  </section>

  <section>
    <h2>Typographie</h2>
    <p class="leika-text-brand-wordmark">Brand / Wordmark · Lora 16-18</p>
    <p class="leika-text-compact">Text / Compact · Inter 13-18 — texte de lecture dense.</p>
    <p class="leika-text-label">Interface / Label · Inter 12-16 — boutons, champs, lignes.</p>
    <p class="leika-text-label-strong">Interface / Label strong · Inter 12-16 semibold</p>
    <p class="leika-text-caption">Interface / Caption · Inter 10-12 — aides, erreurs, détails.</p>
  </section>

  <section>
    <h2>Typographie · échelle confort</h2>
    <p class="leika-text-comfort-display">Display · 24-32</p>
    <p class="leika-text-comfort-title">Title · 20-28</p>
    <p class="leika-text-comfort-heading">Heading · 16-24</p>
    <p class="leika-text-comfort-lead">Lead · 14-20 — la phrase à lire en premier.</p>
    <p class="leika-text-comfort-body">Body · 13-20 — texte courant des produits grand public.</p>
    <p class="leika-text-comfort-body-strong">Body strong · 13-20 — noms, libellés à repérer.</p>
    <p class="leika-text-comfort-caption">Caption · 12-16 — dates, métadonnées, aides.</p>
  </section>
</main>

<style>
  .top {
    display: flex;
    align-items: baseline;
    gap: var(--space-016);
    padding: var(--space-016) var(--space-032);
    background: var(--background-surface-default);
    border-bottom: 1px solid var(--border-neutral-subtle);
  }
  .top :global(.accent) {
    margin-left: auto;
  }
  main {
    display: flex;
    flex-direction: column;
    gap: var(--space-024);
    padding: var(--space-032);
    max-width: 1200px;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: var(--space-012);
    padding: var(--space-024);
    border-radius: var(--radius-008);
    background: var(--background-surface-default);
  }
  h2 {
    margin: 0 0 var(--space-004);
    font-size: var(--size-013);
    line-height: var(--line-height-018);
    font-weight: var(--weight-semibold);
  }
  p {
    margin: 0;
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-012);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: var(--space-012);
    align-items: start;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-008);
  }
  .spaced {
    padding: var(--space-008);
    border-radius: var(--radius-006);
    background: var(--background-surface-muted);
  }
  .columns {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-024);
    align-items: flex-start;
  }
  .panel {
    width: 280px;
    padding: var(--space-008);
    border: 1px solid var(--border-neutral-subtle);
    border-radius: var(--radius-006);
  }
  .families {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--space-012);
  }
  .family {
    display: flex;
    flex-direction: column;
    gap: var(--space-012);
    padding: var(--space-012);
    border: 1px solid var(--border-neutral-subtle);
    border-radius: var(--radius-006);
  }
  .icons {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: var(--space-012);
  }
  .icon-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-006);
    font-size: var(--size-010);
  }
  .swatches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: var(--space-006) var(--space-016);
  }
  .swatch {
    display: flex;
    align-items: center;
    gap: var(--space-008);
  }
  .chip {
    width: 20px;
    height: 20px;
    border-radius: var(--radius-004);
    border: 1px solid var(--border-neutral-subtle);
  }
  code {
    font-size: var(--size-012);
  }
  .muted {
    color: var(--foreground-neutral-muted);
  }
</style>
