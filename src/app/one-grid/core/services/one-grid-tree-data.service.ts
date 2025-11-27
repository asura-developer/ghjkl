import { Injectable } from '@angular/core';
import { TreeNode } from '../models/one-tree-data.model';

@Injectable({
  providedIn: 'root'
})
export class OneGridTreeDataService {

  create<T>(tree: TreeNode<T>[], parentId: string | null, newNode: TreeNode<T>): TreeNode<T>[] {
  
    if (!parentId) {

      return [newNode, ...tree];
    }
  
    return tree.map(node => {

      if (node.id === parentId) {

        return { ...node, children: [newNode, ...(node.children || [])] };
      }
  
      if (node.children) {

        return { ...node, children: this.create(node.children, parentId, newNode) };
      }
  
      return node;
    });
  }
  
  update<T>(tree: TreeNode<T>[], nodeId: string, updatedData: Partial<T>): TreeNode<T>[] {
  
    return tree.map(node => {

      if (node.id === nodeId) {

        return  { ...node, ...updatedData };
      }
  
      if (node.children) {

        return { ...node, children: this.update(node.children, nodeId, updatedData) };
      }
  
      return node;
    });
  }
  
  delete<T>(tree: TreeNode<T>[], nodeId: string): TreeNode<T>[] {
  
    return tree.filter(node => node.id !== nodeId).map(node => ({ ...node, children: node.children ? this.delete(node.children, nodeId) : [] }));
  }
  
  find<T = any>(treeData: TreeNode<T>[], nodeId: string): TreeNode<T> | null {
  
    for (const node of treeData) {

      if (node.id === nodeId) {

        return node;
      }
  
      if (node.children) {

        const found = this.find(node.children, nodeId);

        if (found) return found;
      }
    }
  
    return null;
  }
}
