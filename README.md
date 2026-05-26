# bundle-analyzer-3d

Hey! 📦

Wondering what's taking up all that space in your directory? `bundle-analyzer-3d` recurses through your folder, extracts file sizes, and generates a shiny Three.js local HTML file so you can fly around your files in 3D!

## Getting Started

1. Run the tool against a directory:
   ```bash
   npx bundle-analyzer-3d ./my-project
   ```

It will skip `node_modules` and `.git` by default to keep the universe from collapsing. A report will be generated and opened in your browser!
