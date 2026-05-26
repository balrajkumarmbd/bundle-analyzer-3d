#!/usr/bin/env node

import { program } from 'commander';
import { runAnalyzer } from '../src/index.js';

program
  .name('bundle-analyzer-3d')
  .description('Extract file sizes and generate an interactive 3D visualization of directory bloat')
  .version('1.0.0')
  .argument('<dir>', 'Path to the directory to analyze')
  .action(runAnalyzer);

program.parse(process.argv);
