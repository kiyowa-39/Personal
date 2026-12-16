*This is a sample writeup about an invented challenge. Replace it with your own.*

## The challenge

We are given a small website with three pages and one hint: *"Not every door has a handle."*

## Looking around

The visible pages contain nothing unusual. Before guessing, it is worth reading the files a site publishes for crawlers:

```bash
curl https://challenge.example/robots.txt
```

```text
User-agent: *
Disallow: /staff-room/
```

A `Disallow` line only asks crawlers to stay away. It does not restrict access.

## Getting in

Visiting `/staff-room/` shows the flag, `FLAG{sample_only}`.

## Takeaways

| Mistake | Fix |
| --- | --- |
| Hiding a page instead of protecting it | Require authentication |
| Listing secret paths in `robots.txt` | Keep secrets off the public server |
