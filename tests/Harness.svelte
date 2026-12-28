<script lang="ts">
  import { Avatar, Button, Feedback, InlineField, InlineList, SegmentedControl, Select, Switch, TextField } from '../src/lib';
  let view = $state('kanban');
  let note = $state('En clair');
</script>

<Button variant="tertiary" pressed data-test="toggled">Kanban</Button>
<Button indicator="Tes critères ont changé." data-test="indicated">Relancer</Button>
<div data-test="field"><TextField label="Salaire" value="40 k€" error="Sous le plancher." /></div>
<div data-test="select">
  <form>
    <Select
      label="Couleur"
      name="couleur"
      value="b"
      options={[{ value: 'a', label: 'Ambre' }, { value: 'b', label: 'Bleu' }, { value: 'c', label: 'Cyan', disabled: true }, { value: 'e', label: 'Écru' }]}
    />
  </form>
</div>
<SegmentedControl
  label="Vue"
  bind:value={view}
  segments={[{ value: 'kanban', label: 'Kanban' }, { value: 'frise', label: 'Frise' }]}
/>
<SegmentedControl variant="outline" label="Vue sur le canevas" value="a" segments={[{ value: 'a', label: 'A' }]} />
<Switch checked>Remote</Switch>
<Feedback kind="error">Échec</Feedback>
<Avatar name="Camille Exemple" />
<span data-test="logo"><Avatar name="Acme Corp" shape="square" src="/logo.png" /></span>
<div data-test="inline"><InlineField label="Note" bind:value={note} />{#snippet rich()}<b>En</b> forme{/snippet}<InlineField label="Mise en forme" value="En forme" display={rich} /></div>
<form data-test="inline-list"><InlineList label="Sujet" name="sujets" items={['Un', 'Deux']} placeholder="Ajouter" max={4} /></form>
