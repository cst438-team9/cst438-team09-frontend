import { useState, useRef } from 'react';
import { GRADEBOOK_URL } from '../../Constants';
import Messages from '../Messages';

const AssignmentUpdate = ({ editAssignment, onClose }) => {


  const [message, setMessage] = useState('');
  const [assignment, setAssignment] = useState({});
  const dialogRef = useRef();

  /*
   *  dialog for edit of an assignment
   */
  const editOpen = () => {
    setMessage('');
    setAssignment(editAssignment);
    // to be implemented.  invoke showModal() method on the dialog element.
    dialogRef.current.showModal();
  };

  const onChange = (event) => {
        setAssignment({ ...assignment, [event.target.name]: event.target.value });
    };

  const saveAssignment = async (event) => {
    if (!assignment.title.trim() || !assignment.dueDate) {
      setMessage('Title and due date are required.');
      return;
    }

    setMessage('');
    try {
      const response = await fetch(`${GRADEBOOK_URL}/assignments`, {
        method: 'PUT',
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
      <button onClick={editOpen}>Edit</button>
      <dialog ref={dialogRef} >
        <h2>Edit Assignment</h2>
        <Messages response={message} />
        <p id="assignmentID">Id = {assignment.id}</p>
        <input id="assignmentTitle" type="text" name="title" value={assignment.title ?? ''} onChange={onChange}/>
        <input id="assignmentDate" type="date" name="dueDate" value={assignment.dueDate ?? ''} onChange={onChange}/>
        <button id="closeButton" type="button" onClick={() => dialogRef.current.close()}>Close</button>
        <button id="saveButton" type="submit" onClick={saveAssignment}>Save</button>
      </dialog>
    </>
  )
}

export default AssignmentUpdate;
