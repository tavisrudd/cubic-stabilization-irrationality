export SOURCE_DATE_EPOCH = 1789084800
export FORCE_SOURCE_DATE = 1

# toolchain/ holds only the flake files, so Nix does not copy the paper into its store.
TEXSHELL ?= nix develop 'path:./toolchain\#manuscript' --command
LATEXMK ?= $(TEXSHELL) latexmk
LATEXMK_FLAGS ?= -xelatex -interaction=nonstopmode -halt-on-error
PYTHON ?= uv run --with sympy==1.14.0 python3
LINT_PYTHON ?= nix shell nixpkgs\#python3 -c python3
SOURCE := cubic_stabilization_irrationality.tex

.PHONY: all check verify manuscript warnings clean distclean

all: verify manuscript

check: verify manuscript warnings

verify:
	$(PYTHON) verification/derive_slice_cover.py \
		--check-certificate verification/slice-cover-certificate.json \
		--check-empty-certificates verification/groebner-empty-certificates.json \
		--check-tex-artifact verification/slice-cover-values.tex
	$(PYTHON) verification/check_slice_cover.py \
		--check-certificate verification/slice-cover-certificate.json \
		--check-empty-certificates verification/groebner-empty-certificates.json
	$(PYTHON) verification/derive_rank_four.py
	$(LINT_PYTHON) verification/check_rank_four.py
	$(PYTHON) verification/check_family_arithmetic.py --check-output verification/family-arithmetic.json
	$(LINT_PYTHON) verification/check_metadata.py

manuscript: $(SOURCE) formal-annotations.tex verification/slice-cover-values.tex verification/rank-four-values.tex
	$(LATEXMK) $(LATEXMK_FLAGS) $(SOURCE)

warnings: manuscript
	@if grep -En 'Overfull|Underfull|LaTeX Warning|Package .* Warning|undefined references|Citation .* undefined' cubic_stabilization_irrationality.log; then \
		exit 1; \
	fi

clean:
	$(LATEXMK) -c $(SOURCE)

distclean:
	$(LATEXMK) -C $(SOURCE)

.PHONY: visual visual-update
visual visual-update:
	nix develop "path:$(CURDIR)/toolchain#visual" -c \
		env SOURCE_DATE_EPOCH=1797292800 FORCE_SOURCE_DATE=1 TZ=UTC LC_ALL=C \
		python3 visual_proof/build.py $(if $(filter visual-update,$@),--update)
