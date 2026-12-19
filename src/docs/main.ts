import { mount } from 'svelte';
import '../lib/styles/fonts.css';
import '../lib/styles/tokens.css';
import '../lib/styles/base.css';
import Showcase from './Showcase.svelte';

mount(Showcase, { target: document.getElementById('app')! });
