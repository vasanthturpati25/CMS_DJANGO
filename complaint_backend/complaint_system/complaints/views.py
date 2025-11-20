from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import User, Complaint

@api_view(['POST'])
def login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    try:
        user = User.objects.get(username=username)
        if user.check_password(password):
            return Response({
                'success': True,
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'role': user.role
                }
            })
        else:
            return Response({'success': False, 'error': 'Invalid credentials'})
    except User.DoesNotExist:
        return Response({'success': False, 'error': 'User not found'})

@api_view(['POST'])
def register(request):
    username = request.data.get('username')
    password = request.data.get('password')
    role = request.data.get('role', 'student')
    
    if User.objects.filter(username=username).exists():
        return Response({'success': False, 'error': 'Username already exists'})
    
    user = User.objects.create(
        username=username,
        role=role
    )
    user.set_password(password)
    user.save()
    
    return Response({'success': True})

@api_view(['GET', 'POST'])
def complaints(request):
    if request.method == 'GET':
        complaints = Complaint.objects.all().order_by('-created_at')
        data = []
        for complaint in complaints:
            data.append({
                'id': complaint.id,
                'title': complaint.title,
                'category': complaint.category,
                'description': complaint.description,
                'status': complaint.status,
                'created_by': complaint.created_by.id,
                'created_at': complaint.created_at
            })
        return Response(data)
    
    elif request.method == 'POST':
        try:
            created_by = User.objects.get(id=request.data.get('created_by'))
            complaint = Complaint.objects.create(
                title=request.data.get('title'),
                category=request.data.get('category'),
                description=request.data.get('description'),
                created_by=created_by
            )
            return Response({
                'message': 'Complaint created successfully',
                'id': complaint.id
            })
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=400)

@api_view(['PUT', 'DELETE'])
def complaint_detail(request, pk):
    try:
        complaint = Complaint.objects.get(pk=pk)
    except Complaint.DoesNotExist:
        return Response({'error': 'Complaint not found'}, status=404)
    
    if request.method == 'PUT':
        complaint.status = request.data.get('status', complaint.status)
        complaint.save()
        return Response({'message': 'Status updated successfully'})
    
    elif request.method == 'DELETE':
        complaint.delete()
        return Response({'message': 'Complaint deleted successfully'})

@api_view(['POST'])
def create_sample_data(request):
    # Create sample users if they don't exist
    if not User.objects.filter(username='admin').exists():
        admin_user = User.objects.create(username='admin', role='admin')
        admin_user.set_password('admin123')
        admin_user.save()
    
    if not User.objects.filter(username='student').exists():
        student_user = User.objects.create(username='student', role='student')
        student_user.set_password('student123')
        student_user.save()
    
    # Create sample complaints
    if Complaint.objects.count() == 0:
        student_user = User.objects.get(username='student')
        Complaint.objects.create(
            title='Library computers not working',
            category='Facility',
            description='All computers in the library lab are showing blue screen errors since morning.',
            created_by=student_user
        )
        Complaint.objects.create(
            title='Course material not accessible',
            category='Academic',
            description='Unable to access the required reading materials for CS101 course on the portal.',
            created_by=student_user
        )
    
    return Response({'message': 'Sample data created successfully'})