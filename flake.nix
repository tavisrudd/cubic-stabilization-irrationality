{
  description = "Pinned toolchain for the cubic stabilization paper";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs = { nixpkgs, ... }:
    let
      systems = [ "x86_64-linux" "aarch64-linux" "aarch64-darwin" ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in {
      devShells = forAllSystems (system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          base = with pkgs; [ python3 uv gnumake texlive.combined.scheme-full git coreutils ];
        in {
          default = pkgs.mkShell { packages = base; };
          visual = pkgs.mkShell { packages = base ++ [ pkgs.poppler-utils ]; };
          manuscript = pkgs.mkShell { packages = base; };
        });
    };
}
