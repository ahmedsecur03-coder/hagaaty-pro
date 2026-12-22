
'use client';
    
import {
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  CollectionReference,
  DocumentReference,
  SetOptions,
} from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


/**
 * Initiates a setDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function setDocumentNonBlocking(docRef: DocumentReference, data: any, options: SetOptions) {
  const { toast } = useToast();
  setDoc(docRef, data, options).catch(error => {
    console.error("Firestore Error (setDoc):", error);
    toast({
      variant: 'destructive',
      title: 'خطأ في الحفظ',
      description: 'لم نتمكن من حفظ البيانات. قد تكون هناك مشكلة في الصلاحيات.'
    });
  })
}


/**
 * Initiates an addDoc operation for a collection reference.
 * Does NOT await the write operation internally.
 * Returns the Promise for the new doc ref, but typically not awaited by caller.
 */
export function addDocumentNonBlocking(colRef: CollectionReference, data: any) {
  const { toast } = useToast();
  const promise = addDoc(colRef, data)
    .catch(error => {
      console.error("Firestore Error (addDoc):", error);
      toast({
        variant: 'destructive',
        title: 'خطأ في الإضافة',
        description: 'لم نتمكن من إضافة المستند. قد تكون هناك مشكلة في الصلاحيات.'
      });
    });
  return promise;
}


/**
 * Initiates an updateDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function updateDocumentNonBlocking(docRef: DocumentReference, data: any) {
  const { toast } = useToast();
  updateDoc(docRef, data)
    .catch(error => {
      console.error("Firestore Error (updateDoc):", error);
      toast({
        variant: 'destructive',
        title: 'خطأ في التحديث',
        description: 'لم نتمكن من تحديث البيانات. قد تكون هناك مشكلة في الصلاحيات.'
      });
    });
}


/**
 * Initiates a deleteDoc operation for a document reference.
 * Does NOT await the write operation internally.
 */
export function deleteDocumentNonBlocking(docRef: DocumentReference) {
  const { toast } = useToast();
  deleteDoc(docRef)
    .catch(error => {
      console.error("Firestore Error (deleteDoc):", error);
      toast({
        variant: 'destructive',
        title: 'خطأ في الحذف',
        description: 'لم نتمكن من حذف المستند. قد تكون هناك مشكلة في الصلاحيات.'
      });
    });
}
