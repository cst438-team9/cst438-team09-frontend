import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

const AssignmentAdd = ({ onClose, secNo }) => {

  const [message, setMessage] = useState('');
  const [assignment, setAssignment] = useState({ title: '', dueDate: '' });
  const dialogRef = useRef();

  /*
   *  dialog for add assignment
   */
  const editOpen = () => {
    setMessage('');
    setAssignment({ ...assignment, secNo: secNo, title: '', dueDate: '' });
    // to be implemented.  invoke showModal() method on the dialog element.
    dialogRef.current.showModal();
  };

  const saveAssignment = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const response = await fetch(`${GRADEBOOK_URL}/assignments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': sessionStorage.getItem('jwt'),
        },
        body: JSON.stringify(assignment),
      });
      if (response.ok) {
        dialogRef.current.close();
        onClose();
      } else {
        setMessage(await response.json());
      }
    } catch (err) {
      setMessage(err);
    }
  };

  return (
    <>
      <button id="addAssignmentButton" onClick={editOpen}>Add Assignment</button>
      <dialog ref={dialogRef} >
        <h2>Add Assignment</h2>
        <Messages response={message} />
        <form onSubmit={saveAssignment}>
          <input type="text" name="title" placeholder="Assignment Title" value={assignment.title} onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} required />
          <input type="date" name="dueDate" value={assignment.dueDate} onChange={(e) => setAssignment({ ...assignment, dueDate: e.target.value })} required />
          <button type="button" onClick={() => dialogRef.current.close()}>Close</button>
          <button type="submit">Save</button>
        </form>
      </dialog>
    </>
  )
}

export default AssignmentAdd;
