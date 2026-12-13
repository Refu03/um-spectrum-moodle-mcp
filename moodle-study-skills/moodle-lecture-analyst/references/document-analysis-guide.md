# Document Analysis Guide

## Citation Rules
- **PDF**: Cite `Page N` from `unitLabel` returned by `moodle_get_file`.
- **PPTX**: Cite `Slide N` from `unitLabel`.
- **XLSX**: Cite `Sheet: <name>`.
- **Moodle Page (`mod_page`)**: Cite `moodle_get_resource_details` output and module URL.

## Handling Large Decks/Notes
- Start with `page: 1, chunksPerPage: 10` on `moodle_get_file`, then check `pagination.hasNextPage` and read subsequent pages if needed.
- Use `searchQuery` on `moodle_get_file` when targeting a specific theorem or formula in a 50+ page PDF.
