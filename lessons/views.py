import os
import json
import markdown2
from pathlib import Path
from django.shortcuts import render
from django.http import Http404
from django.conf import settings


def _get_chapters():
    """Return sorted list of chapter metadata dicts."""
    chapters_dir = Path(settings.CONTENT_DIR) / 'chapters'
    chapters = []
    if not chapters_dir.exists():
        return chapters
    for chapter_path in sorted(chapters_dir.iterdir()):
        if chapter_path.is_dir():
            md_file = chapter_path / 'chapter.md'
            if md_file.exists():
                with open(md_file, 'r', encoding='utf-8') as f:
                    first_line = f.readline().strip().lstrip('# ')
                chapters.append({
                    'slug': chapter_path.name,
                    'title': first_line,
                    'path': chapter_path,
                })
    return chapters


def chapter_list(request):
    """Landing page: list all available chapters."""
    chapters = _get_chapters()
    return render(request, 'lessons/chapter_list.html', {'chapters': chapters})


def chapter_detail(request, chapter_slug):
    """Render a single chapter's Markdown content as HTML."""
    chapters_dir = Path(settings.CONTENT_DIR) / 'chapters'
    chapter_path = chapters_dir / chapter_slug

    if not chapter_path.exists() or not chapter_path.is_dir():
        raise Http404(f"Chapter '{chapter_slug}' not found.")

    md_file = chapter_path / 'chapter.md'
    if not md_file.exists():
        raise Http404(f"No content file found for chapter '{chapter_slug}'.")

    with open(md_file, 'r', encoding='utf-8') as f:
        raw_markdown = f.read()

    html_content = markdown2.markdown(
        raw_markdown,
        extras=['fenced-code-blocks', 'tables', 'header-ids', 'strike', 'code-friendly']
    )

    exercises_dir = chapter_path / 'exercises'
    exercises = []
    if exercises_dir.exists():
        for ex_file in sorted(exercises_dir.glob('*.json')):
            with open(ex_file, 'r', encoding='utf-8') as f:
                try:
                    ex_data = json.load(f)
                    exercises.append(ex_data)
                except json.JSONDecodeError:
                    pass

    all_chapters = _get_chapters()
    slugs = [c['slug'] for c in all_chapters]
    current_index = slugs.index(chapter_slug) if chapter_slug in slugs else -1
    prev_chapter = all_chapters[current_index - 1] if current_index > 0 else None
    next_chapter = all_chapters[current_index + 1] if current_index < len(all_chapters) - 1 else None

    context = {
        'chapter_slug': chapter_slug,
        'content_html': html_content,
        'exercises': exercises,
        'prev_chapter': prev_chapter,
        'next_chapter': next_chapter,
    }
    return render(request, 'lessons/chapter_detail.html', context)
