import { OneRowNode } from "../core/instants/one-row-node.class";

export function flatten(nodes: OneRowNode[]): OneRowNode[] {

    const result: OneRowNode[] = [];

    const dfs = (node: OneRowNode) => {

        result.push(node);

        if (node.children) {

            node.children.forEach(dfs);
        }
    };

    nodes.forEach(dfs);

    return result;
}

export function computeVisible(allNodes: OneRowNode[]): OneRowNode[] {

    const result: OneRowNode[] = [];

    const dfs = (node: OneRowNode, visible: boolean) => {

        if (!visible) return; // parent collapsed

        result.push(node);

        if (node.expanded && node.children) {

        node.children.forEach(child => dfs(child, true));
        }
    };

    // roots are always visible
    allNodes.filter(n => !n.parent).forEach(root => dfs(root, true));

    return result;
}