import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getUser, getAssignments, getCourses, addSubmission, getSubmissions, type User, type Assignment, type Submission } from '@/lib/storage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Calendar, FileText, Upload, CheckCircle2, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

const AssignmentDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [courseName, setCourseName] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    const currentUser = getUser();
    if (!currentUser) {
      navigate('/');
      return;
    }
    setUser(currentUser);

    if (id) {
      const assignments = getAssignments();
      const foundAssignment = assignments.find(a => a.id === id);
      if (foundAssignment) {
        setAssignment(foundAssignment);
        const courses = getCourses();
        const course = courses.find(c => c.id === foundAssignment.courseId);
        if (course) {
          setCourseName(course.title);
        }
        setSubmissions(getSubmissions(id));
      } else {
        navigate('/dashboard');
      }
    }
  }, [id, navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile || !user || !assignment) return;

    const submission: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      assignmentId: assignment.id,
      studentId: user.id,
      studentName: user.name,
      fileName: selectedFile.name,
      submittedAt: new Date().toISOString(),
    };

    addSubmission(submission);
    setSubmissions([...submissions, submission]);
    setSelectedFile(null);
    
    toast({
      title: 'Submission Successful',
      description: 'Your assignment has been submitted successfully.',
    });
  };

  if (!user || !assignment) return null;

  const isOverdue = new Date(assignment.dueDate) < new Date();
  const userSubmission = submissions.find(s => s.studentId === user.id);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate(`/course/${assignment.courseId}`)} 
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Course
          </Button>
          <div>
            <p className="text-sm text-muted-foreground mb-1">{courseName}</p>
            <h1 className="text-2xl font-bold mb-2">{assignment.title}</h1>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={isOverdue ? 'destructive' : 'secondary'}>
                {isOverdue ? (
                  <>
                    <Clock className="h-3 w-3 mr-1" />
                    Overdue
                  </>
                ) : (
                  `${assignment.points} points`
                )}
              </Badge>
              {userSubmission && (
                <Badge variant="default" className="bg-success">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Submitted
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* Assignment Details */}
          <Card>
            <CardHeader>
              <CardTitle>Assignment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Description</h3>
                <p className="text-muted-foreground">{assignment.description}</p>
              </div>
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span className="font-medium mr-2">Due Date:</span>
                <span className={isOverdue ? 'text-destructive' : ''}>
                  {format(new Date(assignment.dueDate), 'PPP p')}
                </span>
              </div>
              <div className="text-sm">
                <span className="font-medium">Points:</span> {assignment.points}
              </div>
            </CardContent>
          </Card>

          {/* Submission Section for Students */}
          {user.role === 'student' && (
            <Card>
              <CardHeader>
                <CardTitle>Your Submission</CardTitle>
                <CardDescription>
                  {userSubmission 
                    ? 'You have already submitted this assignment' 
                    : 'Upload your completed assignment'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {userSubmission ? (
                  <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                      <div className="flex-1">
                        <p className="font-medium">Submitted Successfully</p>
                        <p className="text-sm text-muted-foreground mt-1">
                          File: {userSubmission.fileName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Submitted on: {format(new Date(userSubmission.submittedAt), 'PPP p')}
                        </p>
                        {userSubmission.grade !== undefined && (
                          <p className="text-sm font-medium mt-2">
                            Grade: {userSubmission.grade}/{assignment.points}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="file">Select File</Label>
                      <Input
                        id="file"
                        type="file"
                        onChange={handleFileChange}
                        className="mt-2"
                      />
                      {selectedFile && (
                        <p className="text-sm text-muted-foreground mt-2">
                          Selected: {selectedFile.name}
                        </p>
                      )}
                    </div>
                    <Button 
                      onClick={handleSubmit} 
                      disabled={!selectedFile}
                      className="w-full sm:w-auto"
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Submit Assignment
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* All Submissions for Teachers */}
          {user.role === 'teacher' && (
            <Card>
              <CardHeader>
                <CardTitle>Student Submissions</CardTitle>
                <CardDescription>
                  {submissions.length} submission{submissions.length !== 1 ? 's' : ''} received
                </CardDescription>
              </CardHeader>
              <CardContent>
                {submissions.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No submissions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {submissions.map((submission) => (
                      <div 
                        key={submission.id}
                        className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="font-medium">{submission.studentName}</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              {submission.fileName}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Submitted: {format(new Date(submission.submittedAt), 'PPP p')}
                            </p>
                          </div>
                          <Badge variant="secondary">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Received
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
};

export default AssignmentDetail;
