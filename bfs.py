#!/usr/bin/env python3
"""
Breadth-First Search (BFS) script.

Usage:
    python bfs.py                 # run the built-in demo
    python bfs.py A F             # BFS from A, shortest path A -> F
    python bfs.py A               # BFS visit order from A

Graph format: dict mapping a node -> list of neighbours, e.g.
    {"A": ["B", "C"], "B": ["D"], "C": [], "D": []}
"""

from collections import deque


def bfs(graph, start, target=None):
    """
    Breadth-first search from `start`.

    Returns:
        (order, parent) where `order` is the list of nodes in visit
        order and `parent` maps each visited node to the node it was
        discovered from (parent[start] is None).
    """
    if start not in graph:
        raise ValueError(f"start node {start!r} is not in the graph")

    order = []
    parent = {start: None}
    queue = deque([start])

    while queue:
        node = queue.popleft()
        order.append(node)

        if node == target:
            break

        for neighbour in graph.get(node, []):
            if neighbour not in parent:  # not visited yet
                parent[neighbour] = node
                queue.append(neighbour)

    return order, parent


def shortest_path(graph, start, target):
    """Return the shortest path (fewest edges) from start to target, or None."""
    if start not in graph:
        raise ValueError(f"start node {start!r} is not in the graph")
    if target not in graph:
        raise ValueError(f"target node {target!r} is not in the graph")

    _, parent = bfs(graph, start, target)
    if target not in parent:
        return None  # target is unreachable

    path = []
    node = target
    while node is not None:
        path.append(node)
        node = parent[node]
    return list(reversed(path))


def add_edge(graph, u, v, directed=False):
    """Add edge u-v to graph (both ways unless directed=True)."""
    graph.setdefault(u, []).append(v)
    if not directed:
        graph.setdefault(v, []).append(u)
    else:
        graph.setdefault(v, graph.get(v, []))
    return graph


def demo_graph():
    graph = {}
    for u, v in [
        ("A", "B"), ("A", "C"),
        ("B", "D"), ("B", "E"),
        ("C", "F"),
        ("E", "F"),
    ]:
        add_edge(graph, u, v)
    graph.setdefault("G", [])  # isolated node (unreachable from A)
    return graph


def main():
    import sys

    graph = demo_graph()
    args = sys.argv[1:]

    if not args:
        order, _ = bfs(graph, "A")
        print("Graph:", graph)
        print("BFS visit order from A:", " -> ".join(order))
        path = shortest_path(graph, "A", "F")
        print("Shortest path A -> F:", " -> ".join(path) if path else "unreachable")
        path = shortest_path(graph, "A", "G")
        print("Shortest path A -> G:", path if path else "unreachable (expected)")
        return

    start = args[0]
    order, _ = bfs(graph, start)
    print(f"BFS visit order from {start}:", " -> ".join(order))

    if len(args) > 1:
        target = args[1]
        path = shortest_path(graph, start, target)
        if path:
            print(f"Shortest path {start} -> {target}:", " -> ".join(path))
        else:
            print(f"No path from {start} to {target}")


if __name__ == "__main__":
    main()
