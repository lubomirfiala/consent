NODE := docker compose run --rm node

CURRENT_VERSION := $(shell git describe --tags --abbrev=0 2>/dev/null | sed 's/^v//' | grep . || echo "0.0.0")
MAJOR := $(word 1,$(subst ., ,$(CURRENT_VERSION)))
MINOR := $(word 2,$(subst ., ,$(CURRENT_VERSION)))
PATCH := $(word 3,$(subst ., ,$(CURRENT_VERSION)))

# Install the Node packages.
install:
	$(NODE) npm install

# Build public/ (the files that a page loads) and dist/ (the file that website code imports).
build:
	$(NODE) npm run build

test:
	$(NODE) npm run test

lint:
	$(NODE) npm run lint

# All checks before a commit or a release. The last step fails when the committed build
# is not the build of the current source.
check:
	$(NODE) npm run check
	@test -z "$$(git status --porcelain -- public dist)" \
		|| (echo "The built files in public/ or dist/ differ from the committed files. Commit the new build." && git status --short -- public dist && exit 1)

bump-major:
	@NEW=$$(($(MAJOR)+1)).0.0; git tag -a "v$$NEW" -m "v$$NEW"; echo "Tagged v$$NEW"

bump-minor:
	@NEW=$(MAJOR).$$(($(MINOR)+1)).0; git tag -a "v$$NEW" -m "v$$NEW"; echo "Tagged v$$NEW"

bump-patch:
	@NEW=$(MAJOR).$(MINOR).$$(($(PATCH)+1)); git tag -a "v$$NEW" -m "v$$NEW"; echo "Tagged v$$NEW"

.PHONY: install build test lint check bump-major bump-minor bump-patch
