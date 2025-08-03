# To learn more about how to use Nix to configure your environment
# see: https://developers.google.com/idx/guides/customize-idx-env
{ pkgs, ... }: {
  # Which nixpkgs channel to use.
  channel = "stable-24.05"; # or "unstable"
  # Use https://search.nixos.org/packages to find packages
  packages = [
    # pkgs.go
    pkgs.firebase-tools
    pkgs.python3
    pkgs.direnv
    pkgs.python311Packages.pip
    pkgs.nodejs
    # pkgs.nodePackages.nodemon
  ];
  env = {
    # Firebase Configuration
    FIREBASE_API_KEY = "AIzaSyAdsaR1yg-Wr01WnJe7wKXEYNHkwg7bBtk";
    FIREBASE_AUTH_DOMAIN = "the-wisdom-weaver.firebaseapp.com";
    FIREBASE_PROJECT_ID = "the-wisdom-weaver";
    FIREBASE_STORAGE_BUCKET = "the-wisdom-weaver.firebasestorage.app";
    FIREBASE_MESSAGING_SENDER_ID = "246066486688";
    FIREBASE_APP_ID = "1:246066486688:web:40e2a691df49b0ea8358c5";
    FIREBASE_MEASUREMENT_ID = "G-HP1B06TZZH";
    # Gemini API Key - REPLACE WITH YOUR KEY
    GEMINI_API_KEY = "AIzaSyBjXVZX22BDa8EXb9QYf8BlWFMz9Eq4z38";
  };
  idx = {
    # Search for the extensions you want on https://open-vsx.org/ and use "publisher.id"
    extensions = [
      # "vscodevim.vim"
      "abusaidm.html-snippets"
      "html-validate.vscode-html-validate"
      "HTMLHint.vscode-htmlhint"
      "ms-vscode.js-debug"
      "alfredbirk.tailwind-documentation"
      "arrterian.nix-env-selector"
      "bbenoist.Nix"
      "bradlc.vscode-tailwindcss"
      "imgildev.vscode-tailwindcss-snippets"
      "jnoortheen.nix-ide"
      "mkhl.direnv"
      "pinage404.nix-extension-pack"
    ];
    # Enable previews
    previews = {
      enable = true;
      previews = {
        web = {
          # Example: run "npm run dev" with PORT set to IDX's defined port for previews,
          # and show it in IDX's web preview panel
          command = ["python3" "-m" "http.server" "$PORT"];
          manager = "web";
          env = {
            # Environment variables to set for your server
            PORT = "$PORT";
          };
        };
      };
    };
    # Workspace lifecycle hooks
    workspace = {
      # Runs when a workspace is first created
      onCreate = {
        # Example: install JS dependencies from NPM
        # npm-install = "npm install";
        # Open editors for the following files by default, if they exist:
        default.openFiles = [ ".idx/dev.nix" "README.md" ];
      };
      # Runs when the workspace is (re)started
      onStart = {
        # Example: start a background task to watch and re-build backend code
        # watch-backend = "npm run watch-backend";
        tailwind-build = '' 
          . ${pkgs.nodejs}/etc/profile.d/nix-npm-exec.sh
          npx tailwindcss -i ./src/input.css -o ./dist/output.css
        '';
      };
    };
  };
}
